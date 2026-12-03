import { Router } from 'express';
import {
  createResource,
  deleteResource,
  getAdminStats,
  handleUploadImage,
  listContacts,
  listResource,
  updateResource,
} from '../controllers/adminController.js';
import { adminOnly, protect } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import {
  attractionBodySchema,
  cityBodySchema,
  dishBodySchema,
  stateBodySchema,
  transportBodySchema,
  validate,
} from '../utils/validators.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/contacts', listContacts);
router.post('/upload', uploadImage.single('image'), handleUploadImage);

const schemas = {
  states: stateBodySchema,
  cities: cityBodySchema,
  attractions: attractionBodySchema,
  dishes: dishBodySchema,
  transports: transportBodySchema,
};

for (const [resource, schema] of Object.entries(schemas)) {
  router.get(`/${resource}`, listResource(resource));
  router.post(`/${resource}`, validate(schema), createResource(resource));
  router.put(`/${resource}/:id`, validate(schema), updateResource(resource));
  router.delete(`/${resource}/:id`, deleteResource(resource));
}

export default router;
