import Prediction from '../models/Prediction.js';
import Ball from '../models/Ball.js';

export const VALID_BUCKETS = ['0-5', '6-10', '11+'];

export const getBucketForRuns = (totalRuns) => {
  if (totalRuns <= 5) return '0-5';
  if (totalRuns <= 10) return '6-10';
  return '11+';
};

export const calculatePredictionPoints = (predictedBucket, actualBucket) => {
  const predIdx = VALID_BUCKETS.indexOf(predictedBucket);
  const actualIdx = VALID_BUCKETS.indexOf(actualBucket);
  if (predIdx === -1 || actualIdx === -1) return 0;
  const diff = Math.abs(predIdx - actualIdx);
  if (diff === 0) return 10;
  if (diff === 1) return 3;
  return 0;
};

export const getLeaderboardData = async (matchId) => {
  const rows = await Prediction.aggregate([
    { $match: { matchId } },
    {
      $group: {
        _id: '$userId',
        totalPoints: { $sum: '$points' },
        correctPredictions: {
          $sum: { $cond: [{ $eq: ['$points', 10] }, 1, 0] },
        },
        totalPredictions: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: '$user.name',
        totalPoints: 1,
        correctPredictions: 1,
        totalPredictions: 1,
      },
    },
    {
      $sort: {
        totalPoints: -1,
        correctPredictions: -1,
        totalPredictions: 1,
        name: 1,
        userId: 1,
      },
    },
  ]);

  return rows.map((row, idx) => ({
    ...row,
    rank: idx + 1,
  }));
};

export const scoreCompletedOver = async ({ matchId, innings, over }) => {
  const overBalls = await Ball.find({ matchId, innings, over }).select('totalRuns').lean();
  const overRuns = overBalls.reduce((sum, b) => sum + (b.totalRuns || 0), 0);
  const actualBucket = getBucketForRuns(overRuns);

  const pendingPredictions = await Prediction.find({
    matchId,
    innings,
    over,
    status: 'pending',
  });

  if (pendingPredictions.length === 0) {
    return { scoredCount: 0, actualBucket, overRuns };
  }

  const bulkOps = pendingPredictions.map((pred) => ({
    updateOne: {
      filter: { _id: pred._id, status: 'pending' },
      update: {
        $set: {
          points: calculatePredictionPoints(pred.bucket, actualBucket),
          status: 'scored',
        },
      },
    },
  }));

  await Prediction.bulkWrite(bulkOps);

  return {
    scoredCount: pendingPredictions.length,
    actualBucket,
    overRuns,
  };
};
