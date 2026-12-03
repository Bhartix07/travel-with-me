import { Router } from 'express';
import {
  deleteItinerary,
  generateItinerary,
  getMyItineraries,
  saveItinerary,
} from '../controllers/plannerController.js';
import { protect } from '../middleware/auth.js';
import {
  itineraryGenerateSchema,
  itinerarySaveSchema,
  validate,
} from '../utils/validators.js';

const router = Router();

router.post('/generate', validate(itineraryGenerateSchema), generateItinerary);
router.post('/save', protect, validate(itinerarySaveSchema), saveItinerary);
router.get('/my', protect, getMyItineraries);
router.delete('/:id', protect, deleteItinerary);

export default router;
