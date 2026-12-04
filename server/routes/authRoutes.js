import express from 'express';
import rateLimit from 'express-rate-limit';
import { loginAdmin, getCurrentAdmin } from '../controllers/authController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Please try again later.' },
});

router.post('/login', authLimiter, loginAdmin);
router.get('/me', protect, adminOnly, getCurrentAdmin);

export default router;
