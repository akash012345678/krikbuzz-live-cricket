import { GoogleGenAI } from '@google/genai';
import BallCommentary from '../models/BallCommentary.js';
import { formatOvers } from './scoringEngine.js';
import { broadcastMatchEvent } from '../websocket/wsHub.js';

const defaultGeminiCommentary = async (contextText) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: `You are a cricket commentator. Write ONE concise, exciting commentary sentence (max 25 words) for this exact delivery. Use ONLY the provided facts; do not invent players, scores, or events.\n\n${contextText}`,
    config: {
      temperature: 0.4,
    },
  });

  const text = response?.text?.trim();
  if (!text) {
    throw new Error('Empty commentary response from Gemini');
  }
  return text;
};

export const generateBallCommentary = async (
  { match, ball },
  generatorFn = defaultGeminiCommentary
) => {
  const contextText = [
    `Match: ${match.teamA} vs ${match.teamB}`,
    `Batting Team: ${match.battingTeam}, Innings: ${ball.innings}`,
    `Score: ${match.runs}/${match.wickets} (${formatOvers(match.legalBalls)} overs)`,
    `Delivery ${ball.over}.${ball.ball}: ${ball.bowler} to ${ball.batter}`,
    `Outcome: ${ball.runs} runs, ${ball.extras} extras (${ball.extraType}), total ${ball.totalRuns} runs, legal=${ball.isLegal}, wicket=${ball.wicket}${ball.wicketType ? ` (${ball.wicketType})` : ''}`,
  ].join('\n');

  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const existing = await BallCommentary.findOne({
        matchId: ball.matchId,
        seq: ball.seq,
      }).lean();
      if (existing) {
        return existing;
      }

      const commentaryText = await generatorFn(contextText);
      const saved = await BallCommentary.create({
        matchId: ball.matchId,
        seq: ball.seq,
        commentary: commentaryText,
      });

      broadcastMatchEvent(ball.matchId, {
        type: 'ai_commentary',
        matchId: ball.matchId,
        seq: ball.seq,
        commentary: saved.commentary,
      });

      return saved;
    } catch (error) {
      if (error.code === 11000) {
        return null;
      }
      if (attempt === maxAttempts) {
        console.error(
          `Commentary generation failed for ${ball.matchId} seq ${ball.seq}: ${error.message}`
        );
        return null;
      }
    }
  }
  return null;
};
