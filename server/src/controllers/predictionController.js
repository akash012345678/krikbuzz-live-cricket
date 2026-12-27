import Match from '../models/Match.js';
import Ball from '../models/Ball.js';
import Prediction from '../models/Prediction.js';
import { VALID_BUCKETS, getLeaderboardData } from '../services/predictionService.js';

export const createPrediction = async (req, res, next) => {
  try {
    const { id: matchId } = req.params;
    const { innings, over, bucket } = req.body || {};

    if (![1, 2].includes(innings)) {
      return res.status(400).json({ message: 'Innings must be 1 or 2' });
    }

    if (typeof over !== 'number' || !Number.isInteger(over) || over < 0) {
      return res.status(400).json({ message: 'Over must be a non-negative integer' });
    }

    if (!VALID_BUCKETS.includes(bucket)) {
      return res.status(400).json({ message: 'Bucket must be one of: 0-5, 6-10, 11+' });
    }

    const match = await Match.findOne({ matchId });
    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    if (match.status === 'completed') {
      return res.status(400).json({ message: 'Cannot submit predictions for a completed match' });
    }

    const overStartedInMatch =
      match.innings > innings ||
      (match.innings === innings && match.legalBalls > over * 6);

    const ballExistsForOver = await Ball.exists({ matchId, innings, over });

    if (overStartedInMatch || ballExistsForOver) {
      return res.status(409).json({
        message: 'Predictions are locked because this over has already started',
      });
    }

    const prediction = await Prediction.create({
      userId: req.user.id,
      matchId,
      innings,
      over,
      bucket,
    });

    return res.status(201).json({ prediction });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You have already submitted a prediction for this over',
      });
    }
    next(error);
  }
};

export const getMyPredictions = async (req, res, next) => {
  try {
    const { id: matchId } = req.params;
    const predictions = await Prediction.find({
      userId: req.user.id,
      matchId,
    }).sort({ innings: 1, over: 1 });

    return res.status(200).json({ predictions });
  } catch (error) {
    next(error);
  }
};

export const getLeaderboard = async (req, res, next) => {
  try {
    const { id: matchId } = req.params;
    const matchExists = await Match.exists({ matchId });
    if (!matchExists) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const leaderboard = await getLeaderboardData(matchId);
    return res.status(200).json({ leaderboard });
  } catch (error) {
    next(error);
  }
};
