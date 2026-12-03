import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { resolveAssetUrl } from '../services/api.js';

export default function StatesPage() {
  const [states, setStates] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/tourism/states')
      .then((res) => setStates(res.data.states || []))
      .finally(() => setLoading(false));
  }, []);

  const visible = states.filter(
    (s) =>
      s.name.toLowerCase().includes(filter.toLowerCase()) ||
      s.tagline.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Explore Indian States</h1>
          <p className="text-slate-600 mt-1">Select a state to browse its cities, food, and budget bands.</p>
        </div>
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter states..."
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm w-full sm:w-64"
        />
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-6">
          {visible.map((s) => (
            <Link
              key={s.slug}
              to={`/states/${s.slug}`}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row"
            >
              <img
                src={resolveAssetUrl(s.imageUrl)}
                alt={s.name}
                className="w-full sm:w-52 h-48 sm:h-auto object-cover bg-orange-50"
              />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-saffron-600">
                    {s.region}
                  </span>
                  <span className="text-xs bg-slate-100 px-2.5 py-0.5 rounded-full text-slate-700">
                    {s.cityCount} Cities
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-1">{s.name}</h2>
                <p className="text-sm text-slate-600 mt-2 flex-1">{s.description}</p>
                <div className="mt-4 text-xs text-slate-500 flex items-center justify-between">
                  <span>Best time: {s.bestTimeToVisit}</span>
                  <span className="font-semibold text-indiaGreen-700">Open State →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
