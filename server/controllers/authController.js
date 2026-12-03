import bcrypt from 'bcryptjs';
import { createDoc, findAll, findOne, updateById } from '../services/store.js';
import { signToken } from '../middleware/auth.js';
import { attachImages } from '../services/imageResolver.js';

function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    favourites: user.favourites || [],
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.toLowerCase();
    const existing = await findOne('users', { email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    // Role is always forced to 'user' at registration for security
    const created = await createDoc('users', {
      name,
      email: normalizedEmail,
      passwordHash,
      role: 'user',
      favourites: [],
    });

    const token = signToken(created);
    return res.status(201).json({ token, user: sanitizeUser(created) });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase();
    const user = await findOne('users', { email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await findOne('users', { _id: req.user.id });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const favSlugs = user.favourites || [];
    const allAttractions = favSlugs.length ? await findAll('attractions') : [];
    const favAttractions = allAttractions.filter((a) => favSlugs.includes(a.slug));
    const enrichedFavs = await attachImages(favAttractions, 'category');

    return res.json({
      user: sanitizeUser(user),
      favouriteAttractions: enrichedFavs,
    });
  } catch (err) {
    return next(err);
  }
}

export async function toggleFavourite(req, res, next) {
  try {
    const { attractionSlug } = req.params;
    const attraction = await findOne('attractions', { slug: attractionSlug });
    if (!attraction) return res.status(404).json({ message: 'Attraction not found' });

    const user = await findOne('users', { _id: req.user.id });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const current = user.favourites || [];
    const exists = current.includes(attractionSlug);
    const updatedFavs = exists
      ? current.filter((s) => s !== attractionSlug)
      : [...current, attractionSlug];

    const updated = await updateById('users', user._id, { favourites: updatedFavs });
    return res.json({
      favourites: updated.favourites,
      added: !exists,
    });
  } catch (err) {
    return next(err);
  }
}
