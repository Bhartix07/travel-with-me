import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Compass, MapPin, Search, ShieldCheck, Utensils } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api.js';

export default function HomePage() {
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);

  useEffect(() => {
    api
      .get('/tourism/states')
      .then((res) => setStates(res.data.states || []))
      .catch(() => setStates([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }
    const { data } = await api.get('/tourism/search', { params: { q: query } });
    setSearchResults(data);
  };

  return (
    <div>
      <section className="relative bg-gradient-to-br from-orange-50 via-amber-50 to-emerald-50 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-orange-200 text-xs font-semibold text-saffron-700 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" /> Database-Grounded · Honest Fares · English & हिन्दी
            </span>
            <h1 className="mt-4 text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Explore Incredible India with{' '}
              <span className="text-saffron-600">Bharat Yatra AI</span>
            </h1>
            <p className="mt-4 text-lg text-slate-600 leading-relaxed">
              Discover curated states, cities, 78+ heritage & natural attractions, regional dishes,
              live weather, interactive maps, day-wise itineraries, and a strictly grounded AI travel
              companion.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Jaipur, Munnar, Goa, Dal Baati, जयपुर..."
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-saffron-500"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-saffron-600 text-white font-semibold hover:bg-saffron-700 shadow-sm"
              >
                Search
              </button>
            </form>

            {searchResults && (
              <div className="mt-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-md max-w-xl space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Search Results
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchResults(null)}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Clear
                  </button>
                </div>
                {searchResults.states.length === 0 &&
                searchResults.cities.length === 0 &&
                searchResults.attractions.length === 0 ? (
                  <p className="text-sm text-slate-500">No matches found in database.</p>
                ) : (
                  <div className="space-y-2 text-sm">
                    {searchResults.states.map((s) => (
                      <Link
                        key={s.slug}
                        to={`/states/${s.slug}`}
                        className="block p-2 rounded-lg hover:bg-orange-50 font-medium text-saffron-700"
                      >
                        State: {s.name}
                      </Link>
                    ))}
                    {searchResults.cities.map((c) => (
                      <Link
                        key={c.slug}
                        to={`/cities/${c.slug}`}
                        className="block p-2 rounded-lg hover:bg-emerald-50 font-medium text-indiaGreen-700"
                      >
                        City: {c.name}
                      </Link>
                    ))}
                    {searchResults.attractions.map((a) => (
                      <Link
                        key={a.slug}
                        to={`/cities/${a.citySlug}`}
                        className="block p-2 rounded-lg hover:bg-slate-50 text-slate-700"
                      >
                        Attraction: <strong>{a.name}</strong> ({a.citySlug})
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/planner"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                <Compass className="w-4 h-4" /> Plan a Trip
              </Link>
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50"
              >
                <Bot className="w-4 h-4 text-saffron-600" /> Ask AI Travel Assistant
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Featured States</h2>
            <p className="text-slate-600 mt-1">
              4 states · 17 cities · 78 attractions · 24 dishes · 17 transport guides
            </p>
          </div>
          <Link
            to="/states"
            className="inline-flex items-center gap-1 text-sm font-semibold text-saffron-600 hover:text-saffron-700"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {states.map((state) => (
              <Link
                key={state.slug}
                to={`/states/${state.slug}`}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col"
              >
                <div className="h-44 overflow-hidden bg-orange-50 relative">
                  <img
                    src={resolveAssetUrl(state.imageUrl)}
                    alt={state.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-xs font-medium">
                    {state.cityCount} Cities
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-bold text-lg text-slate-900 group-hover:text-saffron-600">
                    {state.name}
                  </h3>
                  <p className="text-xs text-saffron-700 font-medium mt-0.5">{state.tagline}</p>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">
                    {state.description}
                  </p>
                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 flex justify-between">
                    <span>Best: {state.bestTimeToVisit}</span>
                    <span className="font-semibold text-indiaGreen-700">Explore →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <MapPin className="w-8 h-8 text-saffron-600" />
            <h3 className="font-bold text-lg mt-3">Honest Transport & Fares</h3>
            <p className="text-sm text-slate-600 mt-2">
              No fabricated fare numbers. Unverified routes clearly show &ldquo;Not verified&rdquo;
              until an admin adds verified fares and source links.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <Bot className="w-8 h-8 text-indiaGreen-600" />
            <h3 className="font-bold text-lg mt-3">Grounded Bilingual AI</h3>
            <p className="text-sm text-slate-600 mt-2">
              Chat in English or Hindi. Every response retrieves matching state, city, food, and
              transport records directly from our database.
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <Utensils className="w-8 h-8 text-amber-600" />
            <h3 className="font-bold text-lg mt-3">Indicative Budget Planner</h3>
            <p className="text-sm text-slate-600 mt-2">
              Build day-wise itineraries with transparent stay, food, transport, and activity budget
              estimates and save them to your profile.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
