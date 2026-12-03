import { findAll } from './store.js';

function detectHindi(text, explicitLang = 'auto') {
  if (explicitLang === 'hi') return true;
  if (explicitLang === 'en') return false;
  if (/[\u0900-\u097F]/.test(text)) return true;
  const hinglishHints = ['kya', 'kaise', 'kahan', 'kitna', 'batao', 'chahiye', 'yatra', 'jaana', 'khana', 'hindi'];
  const lower = text.toLowerCase();
  return hinglishHints.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
}

function normalizeTerms(text) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function scoreRecord(record, queryLower, tokens) {
  const fields = [
    record.name,
    record.slug?.replace(/-/g, ' '),
    record.cityName,
    record.stateSlug?.replace(/-/g, ' '),
    record.citySlug?.replace(/-/g, ' '),
    ...(record.hindiNames || []),
    ...(record.tags || []),
    ...(record.highlights || []),
  ]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase());

  let score = 0;
  for (const field of fields) {
    if (queryLower.includes(field)) score += 10;
    for (const token of tokens) {
      if (field.includes(token)) score += 2;
    }
  }
  return score;
}

export async function retrieveTravelContext(query) {
  const queryLower = query.toLowerCase();
  const tokens = normalizeTerms(query);

  const [states, cities, attractions, dishes, transports] = await Promise.all([
    findAll('states'),
    findAll('cities'),
    findAll('attractions'),
    findAll('dishes'),
    findAll('transports'),
  ]);

  const matchedStates = states
    .map((s) => ({ item: s, score: scoreRecord(s, queryLower, tokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const matchedCities = cities
    .map((c) => ({ item: c, score: scoreRecord(c, queryLower, tokens) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const citySlugsFromMatches = new Set(matchedCities.map((c) => c.slug));
  const stateSlugsFromMatches = new Set([
    ...matchedStates.map((s) => s.slug),
    ...matchedCities.map((c) => c.stateSlug),
  ]);

  const matchedAttractions = attractions
    .map((a) => {
      let s = scoreRecord(a, queryLower, tokens);
      if (citySlugsFromMatches.has(a.citySlug)) s += 3;
      return { item: a, score: s };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((x) => x.item);

  const matchedDishes = dishes
    .map((d) => {
      let s = scoreRecord(d, queryLower, tokens);
      if (stateSlugsFromMatches.has(d.stateSlug) && /food|dish|eat|khana|cuisine|try|खाना/i.test(queryLower)) s += 4;
      return { item: d, score: s };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((x) => x.item);

  const matchedTransports = transports
    .filter(
      (t) =>
        citySlugsFromMatches.has(t.citySlug) ||
        scoreRecord(t, queryLower, tokens) > 0 ||
        t.intercityRoutes?.some((r) => queryLower.includes(r.toCity.toLowerCase()))
    )
    .slice(0, 6);

  return {
    states: matchedStates.slice(0, 4).map((s) => ({
      name: s.name,
      slug: s.slug,
      bestTimeToVisit: s.bestTimeToVisit,
      description: s.description,
      budgetBandsPerPersonPerDayINR: s.budgetBandsPerPersonPerDayINR,
      budgetNote: s.budgetNote,
    })),
    cities: matchedCities.slice(0, 6).map((c) => ({
      name: c.name,
      slug: c.slug,
      stateSlug: c.stateSlug,
      tagline: c.tagline,
      bestTimeToVisit: c.bestTimeToVisit,
      description: c.description,
      safetyTips: c.safetyTips,
    })),
    attractions: matchedAttractions.map((a) => ({
      name: a.name,
      citySlug: a.citySlug,
      stateSlug: a.stateSlug,
      category: a.category,
      description: a.description,
      entryFeeText: a.entryFeeText,
      openingHoursText: a.openingHoursText,
      bestTime: a.bestTime,
      durationHours: a.durationHours,
    })),
    dishes: matchedDishes.map((d) => ({
      name: d.name,
      stateSlug: d.stateSlug,
      diet: d.diet,
      description: d.description,
      whereToTry: d.whereToTry,
    })),
    transports: matchedTransports.map((t) => ({
      cityName: t.cityName,
      citySlug: t.citySlug,
      overview: t.overview,
      nearestAirport: t.nearestAirport,
      nearestRailway: t.nearestRailway,
      localModes: t.localModes,
      intercityRoutes: t.intercityRoutes,
      lastVerified: t.lastVerified,
      disclaimer: t.disclaimer,
    })),
    availableStates: states.map((s) => s.name),
  };
}

function buildDatabaseFallbackReply(query, context, isHindi) {
  const { states, cities, attractions, dishes, transports, availableStates } = context;
  const hasMatches =
    states.length > 0 ||
    cities.length > 0 ||
    attractions.length > 0 ||
    dishes.length > 0 ||
    transports.length > 0;

  if (!hasMatches) {
    if (isHindi) {
      return `**हमारे डेटाबेस से**\nइस प्रश्न के लिए हमारे डेटाबेस में सीधा मिलान नहीं मिला। वर्तमान में हमारे पास **${availableStates.join(', ')}** के शहर, प्रमुख आकर्षण, व्यंजन और परिवहन गाइड उपलब्ध हैं।\n\nकृपया किसी राज्य या शहर (जैसे जयपुर, उदयपुर, कोच्चि, मुन्नार, गोवा, शिमला, मनाली) के बारे में पूछें।`;
    }
    return `**From our database**\nNo direct match was found in our database for that query. Currently we cover **${availableStates.join(', ')}** (17 cities, 78 attractions, 24 dishes, and 17 transport guides).\n\nTry asking about a destination such as Jaipur, Udaipur, Kochi, Munnar, Goa, Shimla, or Manali.`;
  }

  const lines = [];
  lines.push(isHindi ? '**हमारे डेटाबेस से**' : '**From our database**');

  if (transports.length > 0) {
    for (const t of transports.slice(0, 2)) {
      lines.push(
        isHindi
          ? `\n**${t.cityName} परिवहन:** ${t.overview}`
          : `\n**${t.cityName} Transport:** ${t.overview}`
      );
      if (t.nearestAirport || t.nearestRailway) {
        lines.push(`- Airport: ${t.nearestAirport || 'N/A'} | Railway: ${t.nearestRailway || 'N/A'}`);
      }
      for (const route of (t.intercityRoutes || []).slice(0, 3)) {
        const fareNote = route.fareVerified && route.fareEstimate
          ? `₹${route.fareEstimate} (verified)`
          : isHindi
            ? 'किराया सत्यापित नहीं (Unverified)'
            : 'Fares unverified (Not verified)';
        lines.push(
          `- ${t.cityName} → ${route.toCity}: ~${route.approxDistanceKm ?? '?'} km (${route.approxDurationText}), modes: ${(route.modes || []).join(', ')} — ${fareNote}`
        );
      }
      for (const m of (t.localModes || []).slice(0, 3)) {
        const localFare = m.fareVerified && m.fareMin !== null
          ? `₹${m.fareMin}–₹${m.fareMax ?? m.fareMin} (verified)`
          : isHindi
            ? 'किराया सत्यापित नहीं'
            : 'Fare: Not verified';
        lines.push(`- ${m.mode}: ${m.notes} (${localFare})`);
      }
      lines.push(`_${t.disclaimer || 'Indicative estimate – confirm locally before travelling.'}_`);
    }
  }

  if (cities.length > 0) {
    lines.push(isHindi ? '\n**शहर की जानकारी:**' : '\n**Cities:**');
    for (const c of cities.slice(0, 3)) {
      lines.push(`- **${c.name}** (${c.bestTimeToVisit}): ${c.description}`);
    }
  }

  if (states.length > 0 && cities.length === 0) {
    lines.push(isHindi ? '\n**राज्य की जानकारी:**' : '\n**States:**');
    for (const s of states) {
      lines.push(
        `- **${s.name}** (Best time: ${s.bestTimeToVisit}): ${s.description} Indicative daily budget/person: Budget ₹${s.budgetBandsPerPersonPerDayINR?.budget}, Mid ₹${s.budgetBandsPerPersonPerDayINR?.mid}, Luxury ₹${s.budgetBandsPerPersonPerDayINR?.luxury}.`
      );
    }
  }

  if (attractions.length > 0) {
    lines.push(isHindi ? '\n**प्रमुख आकर्षण:**' : '\n**Top Attractions:**');
    for (const a of attractions.slice(0, 5)) {
      lines.push(`- **${a.name}** (${a.category}, best: ${a.bestTime}): ${a.description} [${a.entryFeeText}]`);
    }
  }

  if (dishes.length > 0) {
    lines.push(isHindi ? '\n**प्रसिद्ध व्यंजन:**' : '\n**Local Dishes:**');
    for (const d of dishes.slice(0, 4)) {
      lines.push(`- **${d.name}** (${d.diet}): ${d.description}`);
    }
  }

  lines.push(
    isHindi
      ? '\n**नोट:** यह उत्तर पूरी तरह हमारे डेटाबेस पर आधारित है (कोई AI API कुंजी कॉन्फ़िगर नहीं है)। स्थानीय किराए और समय की पुष्टि यात्रा से पहले करें।'
      : '\n_Database-only mode active (no external LLM key configured). Confirm local fares and timings before travelling._'
  );

  return lines.join('\n');
}

async function callGemini(systemPrompt, userPrompt) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 700 },
    }),
  });
  if (!resp.ok) {
    throw new Error(`Gemini API HTTP ${resp.status}`);
  }
  const data = await resp.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

async function callOpenAI(systemPrompt, userPrompt) {
  const apiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey) return null;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      max_tokens: 700,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!resp.ok) {
    throw new Error(`OpenAI API HTTP ${resp.status}`);
  }
  const data = await resp.json();
  return data?.choices?.[0]?.message?.content || null;
}

export async function generateGroundedChatReply(message, language = 'auto') {
  const isHindi = detectHindi(message, language);
  const context = await retrieveTravelContext(message);

  const systemPrompt = [
    'You are Bharat Yatra AI, a grounded Indian tourism assistant.',
    'STRICT GROUNDING RULES:',
    '1. Answer primarily using the provided DATABASE_CONTEXT JSON.',
    '2. NEVER invent exact ticket prices, auto/bus/taxi fares, or exact opening hours. Whenever fareVerified is false or fare values are null, clearly state that fares are unverified ("Not verified") and say "Indicative estimate – confirm locally before travelling."',
    '3. Clearly label facts taken from the JSON as "From our database" (or "हमारे डेटाबेस से" in Hindi). If you add any general travel tip not in JSON, label it "AI estimate" (or "AI अनुमान").',
    '4. If a destination is not in DATABASE_CONTEXT, clearly say it is not currently in our database and mention the covered states.',
    isHindi ? '5. Respond in clear, helpful Hindi (Devanagari).' : '5. Respond in clear, concise English.',
  ].join('\n');

  const userPrompt = `USER_QUESTION:\n${message}\n\nDATABASE_CONTEXT:\n${JSON.stringify(context)}`;

  const provider = (process.env.LLM_PROVIDER || 'gemini').toLowerCase();
  let llmText = null;
  let mode = 'database-only';

  try {
    if (provider === 'openai' && process.env.OPENAI_API_KEY) {
      llmText = await callOpenAI(systemPrompt, userPrompt);
      if (llmText) mode = 'openai-grounded';
    } else if (process.env.GEMINI_API_KEY) {
      llmText = await callGemini(systemPrompt, userPrompt);
      if (llmText) mode = 'gemini-grounded';
    }
  } catch (err) {
    console.warn('[AI] External LLM call failed, using database fallback:', err.message);
  }

  const reply = llmText || buildDatabaseFallbackReply(message, context, isHindi);
  return {
    reply,
    mode,
    language: isHindi ? 'hi' : 'en',
    sources: {
      states: context.states.map((s) => s.name),
      cities: context.cities.map((c) => c.name),
      attractions: context.attractions.map((a) => a.name),
      dishes: context.dishes.map((d) => d.name),
      transports: context.transports.map((t) => t.cityName),
    },
  };
}
