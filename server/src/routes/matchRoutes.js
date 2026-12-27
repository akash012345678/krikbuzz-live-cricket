import { Router } from 'express';
import { getMatches, getMatchById, getMatchBalls, simulateMatchBall } from '../controllers/matchController.js';
import {
  createPrediction,
  getMyPredictions,
  getLeaderboard,
} from '../controllers/predictionController.js';
import { postChatMessage, getChatMessages } from '../controllers/chatController.js';
import { askMatch } from '../controllers/askController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';
import { chatRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/', getMatches);
router.get('/:id', getMatchById);
router.get('/:id/balls', getMatchBalls);
router.post('/:id/predictions', authenticateToken, requireRole('fan'), createPrediction);
router.get('/:id/predictions/me', authenticateToken, getMyPredictions);
router.get('/:id/leaderboard', getLeaderboard);
router.post('/:id/chat', authenticateToken, chatRateLimiter, postChatMessage);
router.get('/:id/chat', getChatMessages);
router.post('/:id/ask', authenticateToken, askMatch);
router.post('/:id/simulate', authenticateToken, requireRole('admin'), simulateMatchBall);

export default router;
