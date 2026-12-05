import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cacheFile = path.resolve(__dirname, '../data/.image-cache.json');

let memoryCache = null;

function loadCache() {
  if (memoryCache) return memoryCache;
  try {
    if (fs.existsSync(cacheFile)) {
      memoryCache = JSON.parse(fs.readFileSync(cacheFile, 'utf-8'));
      return memoryCache;
    }
  } catch {
    // ignore corrupt cache
  }
  memoryCache = {};
  return memoryCache;
}

function saveCache() {
  if (!memoryCache) return;
  try {
    fs.writeFileSync(cacheFile, JSON.stringify(memoryCache, null, 2), 'utf-8');
  } catch {
    // non-fatal
  }
}

export function buildFallbackSvg(title = 'Travel With Me', subtitle = 'Incredible India') {
  const safeTitle = String(title).replace(/[<>&"']/g, '').slice(0, 32);
  const safeSub = String(subtitle).replace(/[<>&"']/g, '').slice(0, 36);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff7ed"/>
        <stop offset="50%" stop-color="#fed7aa"/>
        <stop offset="100%" stop-color="#bbf7d0"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <circle cx="650" cy="120" r="64" fill="#fb923c" opacity="0.35"/>
    <path d="M0 390 Q200 300 420 370 T800 340 L800 500 L0 500 Z" fill="#166534" opacity="0.22"/>
    <path d="M0 430 Q260 350 520 420 T800 390 L800 500 L0 500 Z" fill="#ea580c" opacity="0.2"/>
    <text x="48" y="235" font-family="system-ui,Segoe UI,sans-serif" font-size="38" font-weight="700" fill="#7c2d12">${safeTitle}</text>
    <text x="48" y="278" font-family="system-ui,Segoe UI,sans-serif" font-size="20" font-weight="500" fill="#14532d">${safeSub}</text>
    <text x="48" y="460" font-family="system-ui,Segoe UI,sans-serif" font-size="14" fill="#475569">Travel With Me · Fallback Artwork</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

async function fetchWikipediaSummaryImage(wikiTitle) {
  if (!wikiTitle) return null;
  const cache = loadCache();
  const key = wikiTitle.trim();
  if (key in cache) {
    return cache[key];
  }

  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(key)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const resp = await fetch(url, {
      headers: { 'User-Agent': 'TravelWithMe/1.0 (college-project)' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!resp.ok) {
      cache[key] = null;
      saveCache();
      return null;
    }
    const json = await resp.json();
    const imgUrl = json?.thumbnail?.source || json?.originalimage?.source || null;
    cache[key] = imgUrl;
    saveCache();
    return imgUrl;
  } catch {
    return null;
  }
}

export async function resolveImage(record, fallbackSubtitle = 'Explore India', { skipNetwork = false } = {}) {
  if (!record) return buildFallbackSvg('Travel With Me', fallbackSubtitle);
  if (record.imageOverride && record.imageOverride.trim()) {
    return record.imageOverride.trim();
  }
  const cache = loadCache();
  if (record.wikiTitle && cache[record.wikiTitle]) {
    return cache[record.wikiTitle];
  }
  if (!skipNetwork && record.wikiTitle) {
    const wikiImg = await fetchWikipediaSummaryImage(record.wikiTitle);
    if (wikiImg) return wikiImg;
  }
  return buildFallbackSvg(record.name || 'Travel With Me', fallbackSubtitle);
}

export async function attachImages(records, subtitleKey = 'tagline') {
  return Promise.all(
    records.map(async (item) => ({
      ...item,
      imageUrl: await resolveImage(item, item[subtitleKey] || item.stateSlug || 'Incredible India'),
    }))
  );
}
