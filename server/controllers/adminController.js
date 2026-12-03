import { countDocs, createDoc, deleteById, findAll, findOne, updateById } from '../services/store.js';

const COLLECTION_MAP = {
  states: 'states',
  cities: 'cities',
  attractions: 'attractions',
  dishes: 'dishes',
  transports: 'transports',
};

export async function getAdminStats(req, res, next) {
  try {
    const [states, cities, attractions, dishes, transports, users, itineraries, contacts] =
      await Promise.all([
        countDocs('states'),
        countDocs('cities'),
        countDocs('attractions'),
        countDocs('dishes'),
        countDocs('transports'),
        countDocs('users'),
        countDocs('itineraries'),
        countDocs('contacts'),
      ]);
    res.json({ counts: { states, cities, attractions, dishes, transports, users, itineraries, contacts } });
  } catch (err) {
    next(err);
  }
}

export function listResource(resource) {
  return async (req, res, next) => {
    try {
      const items = await findAll(COLLECTION_MAP[resource], {}, { name: 1 });
      res.json({ items });
    } catch (err) {
      next(err);
    }
  };
}

export function createResource(resource) {
  return async (req, res, next) => {
    try {
      const col = COLLECTION_MAP[resource];
      const existing = await findOne(col, { slug: req.body.slug });
      if (existing) {
        return res.status(409).json({ message: `Slug "${req.body.slug}" already exists` });
      }
      const created = await createDoc(col, req.body);
      return res.status(201).json({ item: created });
    } catch (err) {
      return next(err);
    }
  };
}

export function updateResource(resource) {
  return async (req, res, next) => {
    try {
      const col = COLLECTION_MAP[resource];
      const updated = await updateById(col, req.params.id, req.body);
      if (!updated) return res.status(404).json({ message: 'Record not found' });
      return res.json({ item: updated });
    } catch (err) {
      return next(err);
    }
  };
}

export function deleteResource(resource) {
  return async (req, res, next) => {
    try {
      const col = COLLECTION_MAP[resource];
      const deleted = await deleteById(col, req.params.id);
      if (!deleted) return res.status(404).json({ message: 'Record not found' });
      return res.json({ message: 'Deleted successfully' });
    } catch (err) {
      return next(err);
    }
  };
}

export async function listContacts(req, res, next) {
  try {
    const items = await findAll('contacts', {}, { createdAt: -1 });
    res.json({ items });
  } catch (err) {
    next(err);
  }
}

export function handleUploadImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file provided' });
  }
  return res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
}
