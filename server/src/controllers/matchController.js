import Match from '../models/Match.js';
import Ball from '../models/Ball.js';
import BallCommentary from '../models/BallCommentary.js';
import { buildScoreboard } from '../services/scoringEngine.js';
import { simulateNextBall } from '../simulator/matchSimulator.js';

export const getMatches = async (req, res, next) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });
    return res.status(200).json({
      matches: matches.map(buildScoreboard),
    });
  } catch (error) {
    next(error);
  }
};

export const getMatchById = async (req, res, next) => {
  try {
    const match = await Match.findOne({ matchId: req.params.id });
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }
    return res.status(200).json({
      match: buildScoreboard(match),
    });
  } catch (error) {
    next(error);
  }
};

export const getMatchBalls = async (req, res, next) => {
  try {
    const { id } = req.params;
    const sinceParam = req.query.since;
    const since = sinceParam === undefined ? 0 : Number(sinceParam);

    if (Number.isNaN(since) || since < 0) {
      return res.status(400).json({ message: 'Query parameter "since" must be a non-negative number' });
    }

    const matchExists = await Match.exists({ matchId: id });
    if (!matchExists) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const balls = await Ball.find({
      matchId: id,
      seq: { $gt: since },
    })
      .sort({ seq: 1 })
      .lean();

    const seqs = balls.map((b) => b.seq);
    const commentaries = seqs.length
      ? await BallCommentary.find({ matchId: id, seq: { $in: seqs } })
          .select('seq commentary')
          .lean()
      : [];
    const commentaryMap = new Map(commentaries.map((c) => [c.seq, c.commentary]));

    const enrichedBalls = balls.map((b) => ({
      ...b,
      commentary: commentaryMap.get(b.seq) || null,
    }));

    return res.status(200).json({ balls: enrichedBalls });
  } catch (error) {
    next(error);
  }
};

export const simulateMatchBall = async (req, res, next) => {
  try {
    const { id } = req.params;
    const match = await Match.findOne({ matchId: id });
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }
    if (match.status === 'completed') {
      return res.status(400).json({ message: 'Match is already completed' });
    }

    const result = await simulateNextBall(id);
    return res.status(200).json({
      ball: result.ball,
      match: result.match ? buildScoreboard(result.match) : null,
    });
  } catch (error) {
    next(error);
  }
};
