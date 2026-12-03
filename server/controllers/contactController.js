import { createDoc } from '../services/store.js';

export async function submitContact(req, res, next) {
  try {
    const created = await createDoc('contacts', req.body);
    res.status(201).json({
      message: 'Thank you! Your message has been received.',
      id: created._id,
    });
  } catch (err) {
    next(err);
  }
}
