import { Router } from 'express';
import { handleChat } from '../controllers/chatController.js';
import { aiLimiter } from '../middleware/rateLimiters.js';
import { chatSchema, validate } from '../utils/validators.js';

const router = Router();

router.post('/', aiLimiter, validate(chatSchema), handleChat);

export default router;
