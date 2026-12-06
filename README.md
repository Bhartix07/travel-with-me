# Travel With Me – Your Smart India Travel Companion

A full-stack MERN tourism platform (college major project). Users explore states, cities, attractions, food, local transport and maps, get day-wise itineraries, and chat with a **database-grounded AI assistant** (Gemini; OpenAI-ready) in English or Hindi.

**Demo data:** Rajasthan, Kerala, Goa, Himachal Pradesh – 4 states, 17 cities, 78 attractions, 24 dishes, 17 transport guides.

## Key design decisions (read before your viva)

| Topic | What the app does |
|---|---|
| **No invented numbers** | Fares, fees and timings are never fabricated. Auto/bus fare fields are `null` until verified; the UI shows "Not verified" and *"Indicative estimate – confirm locally before travelling."* Admins can enter a verified value, a `lastVerified` date and source links. |
| **Grounded chatbot** | `services/retrieval.js` finds the states/cities/attractions/food mentioned in the question (English + common Hindi names), loads those records from MongoDB, and passes them to the LLM as JSON with strict rules (answer only from context, label "From our database" vs "AI estimate"). With no API key, it still answers from the database. |
| **Images** | Records store a Wikipedia `wikiTitle`; `services/imageResolver.js` fetches a licensed photo from Wikipedia/Wikimedia Commons (cached) and falls back to artwork. Admins can override with an uploaded/pasted image. No hot-linked guesses. |
| **Budget** | Trip-planner totals use indicative per-person/day bands stored on each State, split by assumed shares, and are always labelled as estimates. |
| **Scalable data** | New states = new records. Add them in the Admin dashboard (or JSON + `npm run seed`); no frontend changes needed. |
| **Hotels** | Map supports a hotel marker type, but no hotel data is included (no verified source). |

## Tech stack
React 18 · Vite · Tailwind CSS · React Router · Axios · Lucide · Leaflet/OpenStreetMap · Node · Express · MongoDB Atlas · Mongoose · JWT · bcryptjs · Zod · Helmet · express-rate-limit · Gemini API · Open-Meteo.

(`bcryptjs` is the pure-JS port of bcrypt – same algorithm, no native build issues on free hosts.)

## Folder structure
```
bharat-yatra-ai/
├── client/                     React app (Vite)
│   └── src/ components/ pages/ layouts/ services/ hooks/ context/ routes/ assets/
├── server/
│   ├── config/ controllers/ models/ routes/ middleware/ services/ data/ utils/ scripts/
│   ├── server.js  .env.example  package.json
├── docs/API.md                 REST API reference
├── render.yaml                 Render blueprint (backend)
└── README.md
```

## Required accounts / keys
1. **MongoDB Atlas** (free M0) – connection string → `MONGODB_URI`. Allow your IP (or 0.0.0.0/0 for the demo) under *Network Access*. (If `MONGODB_URI` is left blank locally, the server automatically runs in local JSON store mode so you can test immediately!)
2. **Google Gemini API key** (Google AI Studio, free tier) → `GEMINI_API_KEY`. Optional: the app works database-only without it.
3. Optional: `OPENAI_API_KEY` and `LLM_PROVIDER=openai` to switch provider.
Open-Meteo and OpenStreetMap need no key.

## Run locally
Requires Node 18+.
```bash
# 1. Backend
cd server
cp .env.example .env        # fill MONGODB_URI, JWT_SECRET, GEMINI_API_KEY, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run verify-data         # offline check of the JSON data (optional)
npm run seed                # loads data + creates the admin user from .env
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173  (proxies /api to :5000)
```
Log in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` to open **/admin**. Re-running `npm run seed` is safe (upserts by slug); `npm run seed:reset` wipes tourism collections first.

### Build
```bash
cd client && npm run build       # outputs client/dist
cd server && npm test            # no-database smoke test (health, validation, auth guards)
```

## Deployment (easiest 1-click free tier)
**Option 1 – One-Click Unified Deploy on Render (Easiest, 1 URL):**
Click or open: `https://render.com/deploy?repo=https://github.com/Bhartix07/travel-with-me`
Render reads `render.yaml`, builds `client/` + `server/`, and serves the full app at a single URL (`SERVE_CLIENT=true`, zero required env vars). You can optionally add `MONGODB_URI` and `GEMINI_API_KEY` later in the Render **Environment** tab.

For an existing Render Web Service, set **Root Directory** to `.` (repository root), **Build Command** to `npm ci --prefix client && npm run build --prefix client && npm ci --prefix server`, and **Start Command** to `npm start --prefix server`. Set `SERVE_CLIENT=true`; the frontend and API will then share one origin, with the React app at `/` and API routes under `/api`. A service rooted at `server/` cannot build or serve the sibling `client/` directory.

**Option 2 – Separate Backend (Render) + Frontend (Vercel / Cloudflare Pages):**
- **Database:** MongoDB Atlas M0 → run `npm run seed` once locally against the Atlas URI.
- **Backend – Render:** Web Service with root `server`, build `npm install`, start `npm start`. Set `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `CLIENT_ORIGIN` = your frontend URL (comma-separate multiple).
- **Frontend – Vercel or Cloudflare Pages:** root `client`, build `npm run build`, output `dist`. Set `VITE_API_URL` to the Render URL (no trailing slash). SPA fallback is configured (`vercel.json`, `public/_redirects`).

## Security checklist
Passwords hashed (bcrypt, cost 12) · JWT auth · role-based admin routes (`protect` + `adminOnly`) · role cannot be set at registration · Zod validation on bodies · Helmet · CORS allow-list · rate limits (global, auth, **AI 10/min**, contact) · API keys only on the server · centralised error handler · upload type/size limits.

### Manual test checklist
1. `npm run seed` prints counts 4/17/78/24/17. 2. Home loads states and photos. 3. Register → login → heart a place → appears in Favourites. 4. Planner: Jaipur, 3 days → save → see in Profile. 5. Chat: "How can I travel from Kochi to Munnar?" → answer cites distance and says fares unverified. 6. Chat in Hindi. 7. Admin: add a state + city + attraction and see it on the site. 8. Non-admin visiting /admin is redirected.
