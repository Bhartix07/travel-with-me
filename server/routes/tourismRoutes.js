import { Router } from 'express';
import {
  getAttractionBySlug,
  getAttractions,
  getCities,
  getCityBySlug,
  getDishes,
  getStateBySlug,
  getStates,
  getTransports,
  searchAll,
} from '../controllers/tourismController.js';

const router = Router();

router.get('/states', getStates);
router.get('/states/:slug', getStateBySlug);
router.get('/cities', getCities);
router.get('/cities/:slug', getCityBySlug);
router.get('/attractions', getAttractions);
router.get('/attractions/:slug', getAttractionBySlug);
router.get('/dishes', getDishes);
router.get('/transports', getTransports);
router.get('/search', searchAll);

export default router;
