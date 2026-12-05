import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dbState } from '../config/db.js';
import State from '../models/State.js';
import City from '../models/City.js';
import Attraction from '../models/Attraction.js';
import Dish from '../models/Dish.js';
import Transport from '../models/Transport.js';
import User from '../models/User.js';
import Itinerary from '../models/Itinerary.js';
import ContactMessage from '../models/ContactMessage.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../data');
const localStorePath = path.join(dataDir, '.local-store.json');

const MODEL_MAP = {
  states: State,
  cities: City,
  attractions: Attraction,
  dishes: Dish,
  transports: Transport,
  users: User,
  itineraries: Itinerary,
  contacts: ContactMessage,
};

function readSeedJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf-8'));
}

function buildInitialLocalData() {
  const now = new Date().toISOString();
  const withMeta = (arr) =>
    arr.map((item) => ({
      _id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      ...item,
    }));

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@travelwithme.ai').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const adminName = process.env.ADMIN_NAME || 'Travel With Me Admin';

  return {
    states: withMeta(readSeedJson('states.json')),
    cities: withMeta(readSeedJson('cities.json')),
    attractions: withMeta(readSeedJson('attractions.json')),
    dishes: withMeta(readSeedJson('dishes.json')),
    transports: withMeta(readSeedJson('transports.json')),
    users: [
      {
        _id: crypto.randomUUID(),
        name: adminName,
        email: adminEmail,
        passwordHash: bcrypt.hashSync(adminPassword, 12),
        role: 'admin',
        favourites: [],
        createdAt: now,
        updatedAt: now,
      },
    ],
    itineraries: [],
    contacts: [],
  };
}

let memoryStore = null;

function loadLocalStore() {
  if (memoryStore) return memoryStore;
  if (fs.existsSync(localStorePath)) {
    try {
      memoryStore = JSON.parse(fs.readFileSync(localStorePath, 'utf-8'));
      return memoryStore;
    } catch {
      // fall through to rebuild
    }
  }
  memoryStore = buildInitialLocalData();
  saveLocalStore(memoryStore);
  return memoryStore;
}

function saveLocalStore(data) {
  memoryStore = data;
  fs.writeFileSync(localStorePath, JSON.stringify(data, null, 2), 'utf-8');
}

function matchesFilter(doc, filter = {}) {
  return Object.entries(filter).every(([key, val]) => {
    if (val === undefined) return true;
    if (val && typeof val === 'object' && !Array.isArray(val) && !(val instanceof RegExp)) {
      if (Array.isArray(val.$in)) {
        return val.$in.includes(doc[key]);
      }
    }
    return String(doc[key] ?? '') === String(val ?? '');
  });
}

export function isMongoMode() {
  return dbState.mode === 'mongo';
}

export async function findAll(collection, filter = {}, sortObj = null) {
  if (isMongoMode()) {
    let q = MODEL_MAP[collection].find(filter).lean();
    if (sortObj) q = q.sort(sortObj);
    return q;
  }
  const db = loadLocalStore();
  let items = (db[collection] || []).filter((item) => matchesFilter(item, filter));
  if (sortObj) {
    const [[field, dir]] = Object.entries(sortObj);
    items = [...items].sort((a, b) => {
      if (a[field] === b[field]) return 0;
      const cmp = a[field] > b[field] ? 1 : -1;
      return dir < 0 ? -cmp : cmp;
    });
  }
  return items.map((d) => ({ ...d }));
}

export async function findOne(collection, filter = {}) {
  if (isMongoMode()) {
    return MODEL_MAP[collection].findOne(filter).lean();
  }
  const db = loadLocalStore();
  const found = (db[collection] || []).find((item) => matchesFilter(item, filter));
  return found ? { ...found } : null;
}

export async function createDoc(collection, payload) {
  if (isMongoMode()) {
    const created = await MODEL_MAP[collection].create(payload);
    return created.toObject();
  }
  const db = loadLocalStore();
  const now = new Date().toISOString();
  const doc = {
    _id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    ...payload,
  };
  db[collection] = db[collection] || [];
  db[collection].push(doc);
  saveLocalStore(db);
  return { ...doc };
}

export async function upsertBySlug(collection, payload) {
  if (isMongoMode()) {
    return MODEL_MAP[collection]
      .findOneAndUpdate({ slug: payload.slug }, { $set: payload }, { upsert: true, new: true })
      .lean();
  }
  const db = loadLocalStore();
  db[collection] = db[collection] || [];
  const idx = db[collection].findIndex((d) => d.slug === payload.slug);
  const now = new Date().toISOString();
  if (idx >= 0) {
    db[collection][idx] = { ...db[collection][idx], ...payload, updatedAt: now };
    saveLocalStore(db);
    return { ...db[collection][idx] };
  }
  const doc = { _id: crypto.randomUUID(), createdAt: now, updatedAt: now, ...payload };
  db[collection].push(doc);
  saveLocalStore(db);
  return { ...doc };
}

export async function updateById(collection, id, updates) {
  if (isMongoMode()) {
    return MODEL_MAP[collection]
      .findByIdAndUpdate(id, { $set: updates }, { new: true })
      .lean();
  }
  const db = loadLocalStore();
  const list = db[collection] || [];
  const idx = list.findIndex((d) => String(d._id) === String(id));
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
  saveLocalStore(db);
  return { ...list[idx] };
}

export async function updateBySlug(collection, slug, updates) {
  if (isMongoMode()) {
    return MODEL_MAP[collection]
      .findOneAndUpdate({ slug }, { $set: updates }, { new: true })
      .lean();
  }
  const db = loadLocalStore();
  const list = db[collection] || [];
  const idx = list.findIndex((d) => d.slug === slug);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...updates, updatedAt: new Date().toISOString() };
  saveLocalStore(db);
  return { ...list[idx] };
}

export async function deleteById(collection, id) {
  if (isMongoMode()) {
    return MODEL_MAP[collection].findByIdAndDelete(id).lean();
  }
  const db = loadLocalStore();
  const list = db[collection] || [];
  const idx = list.findIndex((d) => String(d._id) === String(id));
  if (idx < 0) return null;
  const [removed] = list.splice(idx, 1);
  saveLocalStore(db);
  return removed;
}

export async function clearCollection(collection) {
  if (isMongoMode()) {
    await MODEL_MAP[collection].deleteMany({});
    return;
  }
  const db = loadLocalStore();
  db[collection] = [];
  saveLocalStore(db);
}

export async function countDocs(collection, filter = {}) {
  if (isMongoMode()) {
    return MODEL_MAP[collection].countDocuments(filter);
  }
  const db = loadLocalStore();
  return (db[collection] || []).filter((item) => matchesFilter(item, filter)).length;
}
