import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Bus, CloudSun, Compass, Plane, Train, Utensils } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api.js';
import AttractionCard from '../components/AttractionCard.jsx';
import CityMap from '../components/CityMap.jsx';

export default function CityDetailPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/tourism/cities/${slug}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="max-w-7xl mx-auto p-8 text-slate-500">Loading city guide...</div>;
  if (!data) return <div className="max-w-7xl mx-auto p-8 text-rose-600">City not found.</div>;

  const { city, state, attractions, dishes, transport, weather } = data;
  const categories = ['all', ...new Set(attractions.map((a) => a.category))];
  const filteredAttractions =
    category === 'all' ? attractions : attractions.filter((a) => a.category === category);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={state ? `/states/${state.slug}` : '/states'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to {state?.name || 'States'}
        </Link>
        <Link
          to={`/planner?city=${city.slug}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-saffron-600 text-white text-sm font-semibold hover:bg-saffron-700"
        >
          <Compass className="w-4 h-4" /> Plan {city.name} Trip
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm grid lg:grid-cols-3">
        <img
          src={resolveAssetUrl(city.imageUrl)}
          alt={city.name}
          className="w-full h-64 lg:h-full object-cover bg-orange-50"
        />
        <div className="lg:col-span-2 p-6 md:p-8 flex flex-col justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
              {state?.name} · Best Time: {city.bestTimeToVisit}
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900 mt-1">{city.name}</h1>
            <p className="text-sm text-slate-500 font-medium">{city.tagline}</p>
            <p className="text-slate-700 mt-3 leading-relaxed">{city.description}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100">
              <div className="flex items-center gap-2 text-xs font-bold uppercase text-sky-800">
                <CloudSun className="w-4 h-4" /> Live Weather (Open-Meteo)
              </div>
              {weather?.available ? (
                <p className="mt-1.5 text-sm text-slate-800">
                  <strong className="text-lg">{weather.temperatureC}°C</strong> · {weather.condition}{' '}
                  · Wind {weather.windKmh} km/h
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-slate-600">{weather?.condition || 'Unavailable'}</p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100">
              <p className="text-xs font-bold uppercase text-amber-800">Local Tips</p>
              <ul className="mt-1 text-xs text-slate-700 list-disc list-inside space-y-0.5">
                {(city.safetyTips || ['Carry water and confirm local timings.']).map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Interactive City Map</h2>
        <CityMap city={city} attractions={attractions} hotels={[]} />
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold text-slate-900">
            Attractions in {city.name} ({filteredAttractions.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                  category === cat
                    ? 'bg-saffron-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAttractions.map((a) => (
            <AttractionCard key={a.slug} attraction={a} />
          ))}
        </div>
      </section>

      {transport && (
        <section className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <Bus className="w-6 h-6 text-saffron-600" /> Local Transport & Connectivity
              </h2>
              <p className="text-slate-600 mt-1 text-sm">{transport.overview}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              <AlertTriangle className="w-3.5 h-3.5" />
              {transport.lastVerified
                ? `Last verified: ${new Date(transport.lastVerified).toLocaleDateString()}`
                : 'Fares: Not verified'}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Plane className="w-5 h-5 text-saffron-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">Nearest Airport</p>
                <p className="text-slate-600">{transport.nearestAirport}</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Train className="w-5 h-5 text-indiaGreen-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">Nearest Railway</p>
                <p className="text-slate-600">{transport.nearestRailway}</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-bold text-slate-900 mb-3">Local Modes</h3>
              <div className="space-y-3">
                {(transport.localModes || []).map((m, i) => (
                  <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 text-sm">{m.mode}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          m.fareVerified && m.fareMin !== null
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {m.fareVerified && m.fareMin !== null
                          ? `₹${m.fareMin}${m.fareMax ? `–₹${m.fareMax}` : ''}`
                          : 'Not verified'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{m.notes}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-3">Intercity Routes</h3>
              <div className="space-y-3">
                {(transport.intercityRoutes || []).map((r, i) => (
                  <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 text-sm">
                        {city.name} → {r.toCity}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                          r.fareVerified && r.fareEstimate !== null
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {r.fareVerified && r.fareEstimate !== null
                          ? `₹${r.fareEstimate}`
                          : 'Fare: Not verified'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      ~{r.approxDistanceKm} km · {r.approxDurationText} · Modes:{' '}
                      {(r.modes || []).join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 italic border-t border-slate-100 pt-3">
            {transport.disclaimer || 'Indicative estimate – confirm locally before travelling.'}
          </p>
        </section>
      )}

      {dishes?.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Utensils className="w-6 h-6 text-saffron-600" /> Dishes to Try in {state?.name}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {dishes.slice(0, 6).map((d) => (
              <div key={d.slug} className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900">{d.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                    {d.diet}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2">{d.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
