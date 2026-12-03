import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../data');

function loadJson(name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf-8'));
}

const states = loadJson('states.json');
const cities = loadJson('cities.json');
const attractions = loadJson('attractions.json');
const dishes = loadJson('dishes.json');
const transports = loadJson('transports.json');

const errors = [];

const checkUniqueSlugs = (arr, label) => {
  const seen = new Set();
  for (const item of arr) {
    if (!item.slug) errors.push(`${label}: missing slug on ${item.name}`);
    if (seen.has(item.slug)) errors.push(`${label}: duplicate slug ${item.slug}`);
    seen.add(item.slug);
  }
  return seen;
};

const stateSlugs = checkUniqueSlugs(states, 'states');
const citySlugs = checkUniqueSlugs(cities, 'cities');
checkUniqueSlugs(attractions, 'attractions');
checkUniqueSlugs(dishes, 'dishes');
checkUniqueSlugs(transports, 'transports');

for (const c of cities) {
  if (!stateSlugs.has(c.stateSlug)) errors.push(`City ${c.slug} references unknown state ${c.stateSlug}`);
  if (typeof c.coordinates?.lat !== 'number' || typeof c.coordinates?.lng !== 'number') {
    errors.push(`City ${c.slug} missing valid coordinates`);
  }
}

for (const a of attractions) {
  if (!citySlugs.has(a.citySlug)) errors.push(`Attraction ${a.slug} references unknown city ${a.citySlug}`);
  if (!stateSlugs.has(a.stateSlug)) errors.push(`Attraction ${a.slug} references unknown state ${a.stateSlug}`);
  if (typeof a.coordinates?.lat !== 'number' || typeof a.coordinates?.lng !== 'number') {
    errors.push(`Attraction ${a.slug} missing valid coordinates`);
  }
}

for (const d of dishes) {
  if (!stateSlugs.has(d.stateSlug)) errors.push(`Dish ${d.slug} references unknown state ${d.stateSlug}`);
}

for (const t of transports) {
  if (!citySlugs.has(t.citySlug)) errors.push(`Transport ${t.slug} references unknown city ${t.citySlug}`);
  for (const m of t.localModes || []) {
    if (m.fareVerified === false && (m.fareMin !== null || m.fareMax !== null)) {
      errors.push(`Transport ${t.slug} has unverified localMode with non-null fare`);
    }
  }
  for (const r of t.intercityRoutes || []) {
    if (r.fareVerified === false && r.fareEstimate !== null) {
      errors.push(`Transport ${t.slug} has unverified route with non-null fare`);
    }
  }
}

console.log(
  `Verified dataset counts: ${states.length}/${cities.length}/${attractions.length}/${dishes.length}/${transports.length} (states/cities/attractions/dishes/transports)`
);

if (errors.length > 0) {
  console.error('Data verification failed:\n' + errors.join('\n'));
  process.exit(1);
}

console.log('All offline data integrity checks passed.');
