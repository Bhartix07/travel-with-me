import { useEffect, useState } from 'react';
import { Calendar, Heart, Trash2, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import api from '../services/api.js';
import AttractionCard from '../components/AttractionCard.jsx';

export default function ProfilePage() {
  const { user, favouriteAttractions } = useAuth();
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadItineraries = () => {
    api
      .get('/planner/my')
      .then((res) => setItineraries(res.data.itineraries || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadItineraries();
  }, []);

  const handleDelete = async (id) => {
    await api.delete(`/planner/${id}`);
    setItineraries((prev) => prev.filter((item) => item._id !== id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-saffron-100 text-saffron-700 flex items-center justify-center">
          <User className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{user?.name}</h1>
          <p className="text-sm text-slate-600">
            {user?.email} · Role: <span className="uppercase font-semibold">{user?.role}</span>
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Heart className="w-6 h-6 text-rose-500" /> Favourite Places ({favouriteAttractions.length})
        </h2>
        {favouriteAttractions.length === 0 ? (
          <p className="text-sm text-slate-500 bg-white rounded-2xl border border-slate-200 p-6">
            You have not hearted any attractions yet. Visit a city guide and click the heart icon on
            places you want to save!
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favouriteAttractions.map((a) => (
              <AttractionCard key={a.slug} attraction={a} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-saffron-600" /> Saved Itineraries ({itineraries.length})
        </h2>
        {loading ? (
          <p className="text-sm text-slate-500">Loading itineraries...</p>
        ) : itineraries.length === 0 ? (
          <p className="text-sm text-slate-500 bg-white rounded-2xl border border-slate-200 p-6">
            No saved itineraries yet. Create one in the Trip Planner!
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {itineraries.map((it) => (
              <div key={it._id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{it.title}</h3>
                    <p className="text-xs text-slate-500">
                      {it.days} days · {it.travelers} travelers · Tier: {it.tier}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(it._id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title="Delete itinerary"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {it.budgetSummary?.totalEstimatedINR && (
                  <p className="text-sm font-semibold text-indiaGreen-700">
                    Indicative Budget: ₹{Number(it.budgetSummary.totalEstimatedINR).toLocaleString('en-IN')}
                  </p>
                )}
                <div className="text-xs text-slate-600 space-y-1 border-t border-slate-100 pt-2">
                  {(it.dayPlan || []).map((d) => (
                    <p key={d.day}>
                      <strong>Day {d.day}:</strong> {(d.slots || []).map((s) => s.activity).join(' · ')}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
