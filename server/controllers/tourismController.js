import { findAll, findOne } from '../services/store.js';
import { attachImages, resolveImage } from '../services/imageResolver.js';
import { getCityWeather } from '../services/weather.js';

export async function getStates(req, res, next) {
  try {
    const states = await findAll('states', {}, { name: 1 });
    const cities = await findAll('cities');
    const enriched = await attachImages(states, 'tagline');
    const withCounts = enriched.map((s) => ({
      ...s,
      cityCount: cities.filter((c) => c.stateSlug === s.slug).length,
    }));
    res.json({ states: withCounts });
  } catch (err) {
    next(err);
  }
}

export async function getStateBySlug(req, res, next) {
  try {
    const state = await findOne('states', { slug: req.params.slug });
    if (!state) return res.status(404).json({ message: 'State not found' });

    const [cities, dishes, attractions] = await Promise.all([
      findAll('cities', { stateSlug: state.slug }, { name: 1 }),
      findAll('dishes', { stateSlug: state.slug }, { name: 1 }),
      findAll('attractions', { stateSlug: state.slug }),
    ]);

    const [stateImg, citiesWithImg, dishesWithImg] = await Promise.all([
      resolveImage(state, state.tagline),
      attachImages(cities, 'tagline'),
      attachImages(dishes, 'diet'),
    ]);

    res.json({
      state: { ...state, imageUrl: stateImg },
      cities: citiesWithImg.map((c) => ({
        ...c,
        attractionCount: attractions.filter((a) => a.citySlug === c.slug).length,
      })),
      dishes: dishesWithImg,
      attractionCount: attractions.length,
    });
  } catch (err) {
    next(err);
  }
}

export async function getCities(req, res, next) {
  try {
    const filter = req.query.state ? { stateSlug: req.query.state } : {};
    const cities = await findAll('cities', filter, { name: 1 });
    const enriched = await attachImages(cities, 'tagline');
    res.json({ cities: enriched });
  } catch (err) {
    next(err);
  }
}

export async function getCityBySlug(req, res, next) {
  try {
    const city = await findOne('cities', { slug: req.params.slug });
    if (!city) return res.status(404).json({ message: 'City not found' });

    const [state, attractions, dishes, transport, weather] = await Promise.all([
      findOne('states', { slug: city.stateSlug }),
      findAll('attractions', { citySlug: city.slug }, { name: 1 }),
      findAll('dishes', { stateSlug: city.stateSlug }, { name: 1 }),
      findOne('transports', { citySlug: city.slug }),
      getCityWeather(city.coordinates.lat, city.coordinates.lng),
    ]);

    const [cityImg, attractionsWithImg, dishesWithImg] = await Promise.all([
      resolveImage(city, city.tagline),
      attachImages(attractions, 'category'),
      attachImages(dishes, 'diet'),
    ]);

    res.json({
      city: { ...city, imageUrl: cityImg },
      state,
      attractions: attractionsWithImg,
      dishes: dishesWithImg,
      transport,
      weather,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAttractions(req, res, next) {
  try {
    const filter = {};
    if (req.query.state) filter.stateSlug = req.query.state;
    if (req.query.city) filter.citySlug = req.query.city;
    if (req.query.category) filter.category = req.query.category;

    let attractions = await findAll('attractions', filter, { name: 1 });
    if (req.query.q) {
      const q = String(req.query.q).toLowerCase();
      attractions = attractions.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          (a.hindiNames || []).some((h) => h.toLowerCase().includes(q))
      );
    }
    const enriched = await attachImages(attractions, 'category');
    res.json({ attractions: enriched });
  } catch (err) {
    next(err);
  }
}

export async function getAttractionBySlug(req, res, next) {
  try {
    const attraction = await findOne('attractions', { slug: req.params.slug });
    if (!attraction) return res.status(404).json({ message: 'Attraction not found' });
    const [city, state, imageUrl] = await Promise.all([
      findOne('cities', { slug: attraction.citySlug }),
      findOne('states', { slug: attraction.stateSlug }),
      resolveImage(attraction, attraction.category),
    ]);
    res.json({ attraction: { ...attraction, imageUrl }, city, state });
  } catch (err) {
    next(err);
  }
}

export async function getDishes(req, res, next) {
  try {
    const filter = req.query.state ? { stateSlug: req.query.state } : {};
    const dishes = await findAll('dishes', filter, { name: 1 });
    const enriched = await attachImages(dishes, 'diet');
    res.json({ dishes: enriched });
  } catch (err) {
    next(err);
  }
}

export async function getTransports(req, res, next) {
  try {
    const filter = {};
    if (req.query.state) filter.stateSlug = req.query.state;
    if (req.query.city) filter.citySlug = req.query.city;
    const transports = await findAll('transports', filter, { cityName: 1 });
    res.json({ transports });
  } catch (err) {
    next(err);
  }
}

export async function searchAll(req, res, next) {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (!q) {
      return res.json({ states: [], cities: [], attractions: [], dishes: [] });
    }
    const [states, cities, attractions, dishes] = await Promise.all([
      findAll('states'),
      findAll('cities'),
      findAll('attractions'),
      findAll('dishes'),
    ]);
    const match = (item) =>
      item.name.toLowerCase().includes(q) ||
      (item.hindiNames || []).some((h) => h.toLowerCase().includes(q)) ||
      (item.tagline || '').toLowerCase().includes(q);

    res.json({
      states: states.filter(match).slice(0, 5),
      cities: cities.filter(match).slice(0, 8),
      attractions: attractions.filter(match).slice(0, 10),
      dishes: dishes.filter(match).slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
}
