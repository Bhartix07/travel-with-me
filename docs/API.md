# Bharat Yatra AI – REST API Reference

Base URL: `/api`

## Health
- `GET /api/health` – Service status, active DB mode (`mongo` or `local`), and LLM configuration flag.

## Tourism (Public)
- `GET /api/tourism/states` – List all states with resolved images and city counts.
- `GET /api/tourism/states/:slug` – State details, cities, and regional dishes.
- `GET /api/tourism/cities?state=<stateSlug>` – List cities (optionally filtered by state).
- `GET /api/tourism/cities/:slug` – City details, attractions, regional dishes, transport guide, and live Open-Meteo weather.
- `GET /api/tourism/attractions?state=&city=&category=&q=` – Filter/search attractions.
- `GET /api/tourism/attractions/:slug` – Single attraction details.
- `GET /api/tourism/dishes?state=` – Regional dishes.
- `GET /api/tourism/transports?state=&city=` – Local & intercity transport guides (unverified fares remain `null` until verified).
- `GET /api/tourism/search?q=` – Unified search across states, cities, attractions, and dishes.

## Auth & User Profile
- `POST /api/auth/register` – Register new user (`role` is always `'user'`).
- `POST /api/auth/login` – Authenticate and receive JWT.
- `GET /api/auth/me` *(Protected)* – Current user profile & favourite attractions.
- `POST /api/auth/favourites/:attractionSlug` *(Protected)* – Toggle favourite attraction.

## Trip Planner
- `POST /api/planner/generate` – Generate day-wise itinerary and indicative budget breakdown.
- `POST /api/planner/save` *(Protected)* – Save generated itinerary to user profile.
- `GET /api/planner/my` *(Protected)* – List saved itineraries.
- `DELETE /api/planner/:id` *(Protected)* – Delete a saved itinerary.

## Grounded AI Chatbot (Rate-limited: 10 req/min)
- `POST /api/chat` – `{ message, language?: 'auto' | 'en' | 'hi' }` – Grounded answers from database context (Gemini/OpenAI if configured, or database-only fallback).

## Contact
- `POST /api/contact` – Submit contact inquiry.

## Admin (Protected + `role === 'admin'`)
- `GET /api/admin/stats` – Collection counts.
- `GET /api/admin/contacts` – Submitted contact messages.
- `POST /api/admin/upload` – Multipart image upload (`image` field, JPG/PNG/WebP ≤ 3MB).
- `GET|POST /api/admin/:resource`, `PUT|DELETE /api/admin/:resource/:id` where `:resource` ∈ `states | cities | attractions | dishes | transports`.
