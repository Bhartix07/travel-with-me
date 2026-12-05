import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import { connectDB, dbState } from '../config/db.js';
import { clearCollection, countDocs, findOne, createDoc, upsertBySlug } from '../services/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../data');

function loadJson(name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf-8'));
}

async function seed() {
  const isReset = process.argv.includes('--reset');
  await connectDB();

  if (isReset) {
    console.log('[Seed] --reset flag detected: clearing tourism collections...');
    await Promise.all([
      clearCollection('states'),
      clearCollection('cities'),
      clearCollection('attractions'),
      clearCollection('dishes'),
      clearCollection('transports'),
    ]);
  }

  const datasets = [
    ['states', loadJson('states.json')],
    ['cities', loadJson('cities.json')],
    ['attractions', loadJson('attractions.json')],
    ['dishes', loadJson('dishes.json')],
    ['transports', loadJson('transports.json')],
  ];

  for (const [col, records] of datasets) {
    for (const record of records) {
      await upsertBySlug(col, record);
    }
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@travelwithme.ai').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const adminName = process.env.ADMIN_NAME || 'Travel With Me Admin';

  const existingAdmin = await findOne('users', { email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await createDoc('users', {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'admin',
      favourites: [],
    });
    console.log(`[Seed] Created admin user: ${adminEmail}`);
  } else {
    console.log(`[Seed] Admin user already exists: ${adminEmail}`);
  }

  const counts = await Promise.all([
    countDocs('states'),
    countDocs('cities'),
    countDocs('attractions'),
    countDocs('dishes'),
    countDocs('transports'),
  ]);

  console.log(`[Seed] Done (${dbState.mode} mode). Counts: ${counts.join('/')}`);

  if (dbState.mode === 'mongo') {
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
