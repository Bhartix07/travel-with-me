import { Router } from 'express';
import { getMe, login, register, toggleFavourite } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { loginSchema, registerSchema, validate } from '../utils/validators.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.get('/me', protect, getMe);
router.post('/favourites/:attractionSlug', protect, toggleFavourite);

export default router;
