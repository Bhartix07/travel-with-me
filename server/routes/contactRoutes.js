import { Router } from 'express';
import { submitContact } from '../controllers/contactController.js';
import { contactLimiter } from '../middleware/rateLimiters.js';
import { contactSchema, validate } from '../utils/validators.js';

const router = Router();

router.post('/', contactLimiter, validate(contactSchema), submitContact);

export default router;
