import mongoose from 'mongoose';

const ballSchema = new mongoose.Schema({
  matchId: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  seq: {
    type: Number,
    required: true,
    min: 1,
  },
  innings: {
    type: Number,
    enum: [1, 2],
    required: true,
  },
  over: {
    type: Number,
    required: true,
    min: 0,
  },
  ball: {
    type: Number,
    required: true,
    min: 1,
    max: 6,
  },
  batter: {
    type: String,
    required: true,
    trim: true,
  },
  bowler: {
    type: String,
    required: true,
    trim: true,
  },
  runs: {
    type: Number,
    default: 0,
    min: 0,
  },
  extras: {
    type: Number,
    default: 0,
    min: 0,
  },
  totalRuns: {
    type: Number,
    required: true,
    min: 0,
  },
  extraType: {
    type: String,
    enum: ['none', 'wide', 'no-ball', 'bye', 'leg-bye'],
    default: 'none',
  },
  isLegal: {
    type: Boolean,
    required: true,
  },
  wicket: {
    type: Boolean,
    default: false,
  },
  wicketType: {
    type: String,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });

const Ball = mongoose.model('Ball', ballSchema);

export default Ball;
