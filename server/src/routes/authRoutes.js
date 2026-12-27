import { Router } from 'express';
import { signup, login, getMe } from '../controllers/authController.js';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', authenticateToken, getMe);
router.get('/admin-check', authenticateToken, requireRole('admin'), (req, res) => {
  res.status(200).json({ message: 'Admin access granted', user: req.user });
});

export default router;
