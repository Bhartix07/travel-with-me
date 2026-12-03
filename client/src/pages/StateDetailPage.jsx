import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Languages, Utensils, Wallet } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api.js';

export default function StateDetailPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/tourism/states/${slug}`)
      .then((res) => setData(res.data))
      .catch(() => setError('State not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="max-w-7xl mx-auto p-8 text-slate-500">Loading state...</div>;
  if (error || !data) return <div className="max-w-7xl mx-auto p-8 text-rose-600">{error}</div>;

  const { state, cities, dishes } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <Link to="/states" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" /> Back to States
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm grid lg:grid-cols-2">
        <img
          src={resolveAssetUrl(state.imageUrl)}
          alt={state.name}
          className="w-full h-72 lg:h-full object-cover bg-orange-50"
        />
        <div className="p-6 md:p-8 flex flex-col justify-between space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
              {state.region} · Capital: {state.capital}
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900 mt-1">{state.name}</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">{state.tagline}</p>
            <p className="text-slate-700 mt-4 leading-relaxed">{state.description}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-orange-50 border border-orange-100 flex items-start gap-2">
              <Calendar className="w-4 h-4 text-saffron-600 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-800">Best Time</p>
                <p className="text-slate-600">{state.bestTimeToVisit}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start gap-2">
              <Languages className="w-4 h-4 text-indiaGreen-600 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-800">Languages</p>
                <p className="text-slate-600">{(state.languages || []).join(', ')}</p>
              </div>
            </div>
          </div>

          {state.budgetBandsPerPersonPerDayINR && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wide">
                <Wallet className="w-4 h-4 text-saffron-600" /> Indicative Per-Person / Day Budget
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <p className="text-[11px] text-slate-500">Budget</p>
                  <p className="font-bold text-slate-900">₹{state.budgetBandsPerPersonPerDayINR.budget}</p>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <p className="text-[11px] text-slate-500">Mid-range</p>
                  <p className="font-bold text-slate-900">₹{state.budgetBandsPerPersonPerDayINR.mid}</p>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <p className="text-[11px] text-slate-500">Luxury</p>
                  <p className="font-bold text-slate-900">₹{state.budgetBandsPerPersonPerDayINR.luxury}</p>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">{state.budgetNote}</p>
            </div>
          )}
        </div>
      </div>

      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-5">Cities in {state.name} ({cities.length})</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cities.map((c) => (
            <Link
              key={c.slug}
              to={`/cities/${c.slug}`}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all"
            >
              <div className="h-44 bg-orange-50 overflow-hidden relative">
                <img
                  src={resolveAssetUrl(c.imageUrl)}
                  alt={c.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-900/75 text-white text-xs">
                  {c.attractionCount} Attractions
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg text-slate-900 group-hover:text-saffron-600">
                  {c.name}
                </h3>
                <p className="text-xs text-saffron-700 font-medium">{c.tagline}</p>
                <p className="text-sm text-slate-600 mt-2 line-clamp-2">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-5 flex items-center gap-2">
          <Utensils className="w-6 h-6 text-saffron-600" /> Regional Dishes ({dishes.length})
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {dishes.map((d) => (
            <div key={d.slug} className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col">
              <img
                src={resolveAssetUrl(d.imageUrl)}
                alt={d.name}
                className="h-40 w-full object-cover bg-orange-50"
              />
              <div className="p-4 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">{d.name}</h3>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                    {d.diet}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2">{d.description}</p>
                <p className="text-xs text-slate-500 mt-2">Try at: {d.whereToTry}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
