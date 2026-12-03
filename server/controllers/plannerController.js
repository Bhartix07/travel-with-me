import { createDoc, deleteById, findAll, findOne } from '../services/store.js';

export async function generateItinerary(req, res, next) {
  try {
    const { citySlug, days, travelers, tier } = req.body;
    const city = await findOne('cities', { slug: citySlug });
    if (!city) return res.status(404).json({ message: 'City not found' });

    const [state, attractions, dishes, transport] = await Promise.all([
      findOne('states', { slug: city.stateSlug }),
      findAll('attractions', { citySlug: city.slug }),
      findAll('dishes', { stateSlug: city.stateSlug }),
      findOne('transports', { citySlug: city.slug }),
    ]);

    const bands = state?.budgetBandsPerPersonPerDayINR || { budget: 1800, mid: 4200, luxury: 9500 };
    const split = state?.budgetShareSplit || { stay: 0.45, food: 0.25, transport: 0.2, activities: 0.1 };
    const perPersonPerDay = bands[tier] || bands.mid;
    const totalEstimatedINR = Math.round(perPersonPerDay * days * travelers);

    const budgetSummary = {
      isEstimate: true,
      label: 'Indicative estimate – confirm locally before booking',
      tier,
      days,
      travelers,
      perPersonPerDayINR: perPersonPerDay,
      totalEstimatedINR,
      breakdownINR: {
        stay: Math.round(totalEstimatedINR * split.stay),
        food: Math.round(totalEstimatedINR * split.food),
        transport: Math.round(totalEstimatedINR * split.transport),
        activities: Math.round(totalEstimatedINR * split.activities),
      },
      sharePercentages: split,
      stateNote: state?.budgetNote || 'Indicative budget band stored per state.',
    };

    const dayPlan = [];
    for (let d = 1; d <= days; d += 1) {
      const morningAttr = attractions[(d - 1) * 2 % Math.max(attractions.length, 1)] || null;
      const afternoonAttr =
        attractions.length > 1
          ? attractions[((d - 1) * 2 + 1) % attractions.length]
          : null;
      const dish = dishes.length ? dishes[(d - 1) % dishes.length] : null;

      dayPlan.push({
        day: d,
        theme:
          d === 1
            ? `Arrival & iconic highlights of ${city.name}`
            : d === days
              ? `Leisure exploration & local flavours in ${city.name}`
              : `Discovering ${city.name} heritage & surroundings`,
        slots: [
          morningAttr
            ? {
                time: 'Morning',
                activity: morningAttr.name,
                slug: morningAttr.slug,
                category: morningAttr.category,
                notes: `${morningAttr.description} (${morningAttr.openingHoursText})`,
              }
            : {
                time: 'Morning',
                activity: `Heritage walk in ${city.name}`,
                notes: city.tagline,
              },
          afternoonAttr && afternoonAttr.slug !== morningAttr?.slug
            ? {
                time: 'Afternoon / Sunset',
                activity: afternoonAttr.name,
                slug: afternoonAttr.slug,
                category: afternoonAttr.category,
                notes: `${afternoonAttr.description} (Best: ${afternoonAttr.bestTime})`,
              }
            : {
                time: 'Afternoon / Sunset',
                activity: `Local markets & viewpoint in ${city.name}`,
                notes: 'Explore local crafts and sunset points.',
              },
          dish
            ? {
                time: 'Evening Food Suggestion',
                activity: `Try ${dish.name} (${dish.diet})`,
                notes: `${dish.description} Where to try: ${dish.whereToTry}`,
              }
            : {
                time: 'Evening',
                activity: 'Regional dinner',
                notes: 'Enjoy regional specialties.',
              },
        ],
      });
    }

    res.json({
      title: `${days}-Day ${city.name} (${state?.name || ''}) Trip`,
      stateSlug: city.stateSlug,
      citySlug: city.slug,
      cityName: city.name,
      days,
      travelers,
      tier,
      budgetSummary,
      dayPlan,
      transportNote: transport?.disclaimer || 'Indicative estimate – confirm locally before travelling.',
    });
  } catch (err) {
    next(err);
  }
}

export async function saveItinerary(req, res, next) {
  try {
    const saved = await createDoc('itineraries', {
      userId: String(req.user.id),
      ...req.body,
    });
    res.status(201).json({ itinerary: saved });
  } catch (err) {
    next(err);
  }
}

export async function getMyItineraries(req, res, next) {
  try {
    const list = await findAll('itineraries', { userId: String(req.user.id) }, { createdAt: -1 });
    res.json({ itineraries: list });
  } catch (err) {
    next(err);
  }
}

export async function deleteItinerary(req, res, next) {
  try {
    const existing = await findOne('itineraries', { _id: req.params.id });
    if (!existing) return res.status(404).json({ message: 'Itinerary not found' });
    if (String(existing.userId) !== String(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await deleteById('itineraries', req.params.id);
    return res.json({ message: 'Itinerary deleted' });
  } catch (err) {
    return next(err);
  }
}
