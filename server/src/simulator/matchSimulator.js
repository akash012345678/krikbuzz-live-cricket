import mongoose from 'mongoose';
import Match from '../models/Match.js';
import Ball from '../models/Ball.js';
import {
  calculateBallPosition,
  calculateDeliveryOutcome,
} from '../services/scoringEngine.js';
import { broadcastBall, broadcastMatchEvent } from '../websocket/wsHub.js';
import {
  scoreCompletedOver,
  getLeaderboardData,
} from '../services/predictionService.js';
import { generateBallCommentary } from '../services/commentaryService.js';

const DEMO_MATCH_ID = 'demo';
const SIMULATOR_INTERVAL_MS = 3000;

const INDIA_BATTERS = [
  'Rohit Sharma',
  'Shubman Gill',
  'Virat Kohli',
  'Shreyas Iyer',
  'KL Rahul',
  'Hardik Pandya',
  'Ravindra Jadeja',
  'Axar Patel',
  'Kuldeep Yadav',
  'Jasprit Bumrah',
  'Mohammed Siraj',
];

const AUSTRALIA_BOWLERS = [
  'Mitchell Starc',
  'Pat Cummins',
  'Josh Hazlewood',
  'Adam Zampa',
  'Glenn Maxwell',
];

const EVENT_POOL = [
  { runs: 0, extras: 0, extraType: 'none', wicket: false, wicketType: null, weight: 32 },
  { runs: 1, extras: 0, extraType: 'none', wicket: false, wicketType: null, weight: 28 },
  { runs: 2, extras: 0, extraType: 'none', wicket: false, wicketType: null, weight: 12 },
  { runs: 4, extras: 0, extraType: 'none', wicket: false, wicketType: null, weight: 10 },
  { runs: 6, extras: 0, extraType: 'none', wicket: false, wicketType: null, weight: 5 },
  { runs: 0, extras: 1, extraType: 'wide', wicket: false, wicketType: null, weight: 5 },
  { runs: 1, extras: 1, extraType: 'no-ball', wicket: false, wicketType: null, weight: 3 },
  { runs: 0, extras: 0, extraType: 'none', wicket: true, wicketType: 'caught', weight: 5 },
];

const pickRandomEvent = () => {
  const totalWeight = EVENT_POOL.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const event of EVENT_POOL) {
    roll -= event.weight;
    if (roll <= 0) {
      return event;
    }
  }
  return EVENT_POOL[0];
};

let simulatorTimer = null;
let isTickRunning = false;

export const ensureDemoMatch = async () => {
  const existing = await Match.findOne({ matchId: DEMO_MATCH_ID });
  if (existing) {
    return existing;
  }

  return Match.create({
    matchId: DEMO_MATCH_ID,
    teamA: 'India',
    teamB: 'Australia',
    status: 'live',
    innings: 1,
    battingTeam: 'India',
    bowlingTeam: 'Australia',
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    lastSeq: 0,
  });
};

export const simulateNextBall = async (matchId = DEMO_MATCH_ID) => {
  const session = await mongoose.startSession();
  let createdBall = null;
  let updatedMatch = null;

  try {
    await session.withTransaction(async () => {
      const match = await Match.findOne({ matchId }).session(session);
      if (!match || match.status === 'completed') {
        return;
      }

      const event = pickRandomEvent();
      const outcome = calculateDeliveryOutcome(event);
      const { over, ball } = calculateBallPosition(match.legalBalls);

      const batterIndex = Math.min(match.wickets, INDIA_BATTERS.length - 1);
      const bowlerIndex = over % AUSTRALIA_BOWLERS.length;

      const nextSeq = match.lastSeq + 1;
      const nextWickets = Math.min(10, match.wickets + outcome.wicketIncrement);
      const nextLegalBalls = match.legalBalls + outcome.legalBallIncrement;
      const nextRuns = match.runs + outcome.totalRuns;

      const [ballDoc] = await Ball.create(
        [
          {
            matchId: match.matchId,
            seq: nextSeq,
            innings: match.innings,
            over,
            ball,
            batter: INDIA_BATTERS[batterIndex],
            bowler: AUSTRALIA_BOWLERS[bowlerIndex],
            runs: outcome.runs,
            extras: outcome.extras,
            totalRuns: outcome.totalRuns,
            extraType: outcome.extraType,
            isLegal: outcome.isLegal,
            wicket: outcome.wicket,
            wicketType: outcome.wicket ? event.wicketType : null,
          },
        ],
        { session }
      );

      match.lastSeq = nextSeq;
      match.runs = nextRuns;
      match.wickets = nextWickets;
      match.legalBalls = nextLegalBalls;

      if (nextWickets >= 10 || nextLegalBalls >= 120) {
        match.status = 'completed';
      }

      updatedMatch = await match.save({ session });
      createdBall = ballDoc;
    });
  } finally {
    await session.endSession();
  }

  if (createdBall) {
    broadcastBall(matchId, createdBall);

    // Fire-and-forget async AI commentary; never block ball broadcast or simulator
    generateBallCommentary({ match: updatedMatch, ball: createdBall }).catch(() => {});

    if (createdBall.isLegal && updatedMatch && updatedMatch.legalBalls % 6 === 0) {
      try {
        const result = await scoreCompletedOver({
          matchId,
          innings: createdBall.innings,
          over: createdBall.over,
        });
        if (result.scoredCount > 0) {
          const leaderboard = await getLeaderboardData(matchId);
          broadcastMatchEvent(matchId, {
            type: 'prediction_scored',
            matchId,
            innings: createdBall.innings,
            over: createdBall.over,
            actualBucket: result.actualBucket,
            overRuns: result.overRuns,
          });
          broadcastMatchEvent(matchId, {
            type: 'leaderboard_update',
            matchId,
            leaderboard,
          });
        }
      } catch (err) {
        console.error(`Over scoring error: ${err.message}`);
      }
    }
  }

  return { ball: createdBall, match: updatedMatch };
};

export const startSimulator = async () => {
  if (simulatorTimer) {
    return;
  }

  await ensureDemoMatch();

  simulatorTimer = setInterval(async () => {
    if (isTickRunning) {
      return;
    }
    isTickRunning = true;
    try {
      const result = await simulateNextBall(DEMO_MATCH_ID);
      if (result?.match?.status === 'completed') {
        stopSimulator();
      }
    } catch (error) {
      console.error(`Simulator tick error: ${error.message}`);
    } finally {
      isTickRunning = false;
    }
  }, SIMULATOR_INTERVAL_MS);

  console.log('Ball simulator started for match "demo" (every 3s)');
};

export const stopSimulator = () => {
  if (simulatorTimer) {
    clearInterval(simulatorTimer);
    simulatorTimer = null;
    console.log('Ball simulator stopped');
  }
};
