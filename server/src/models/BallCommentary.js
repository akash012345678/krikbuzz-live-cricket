import mongoose from 'mongoose';

const ballCommentarySchema = new mongoose.Schema({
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
  commentary: {
    type: String,
    required: true,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

ballCommentarySchema.index({ matchId: 1, seq: 1 }, { unique: true });

const BallCommentary = mongoose.model('BallCommentary', ballCommentarySchema);

export default BallCommentary;
