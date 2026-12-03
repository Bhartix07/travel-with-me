import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookmarkPlus, CheckCircle2, Compass, IndianRupee } from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';

export default function PlannerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [cities, setCities] = useState([]);
  const [citySlug, setCitySlug] = useState(searchParams.get('city') || 'jaipur');
  const [days, setDays] = useState(3);
  const [travelers, setTravelers] = useState(2);
  const [tier, setTier] = useState('mid');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/tourism/cities').then((res) => {
      const list = res.data.cities || [];
      setCities(list);
      if (!searchParams.get('city') && list.length && !list.some((c) => c.slug === citySlug)) {
        setCitySlug(list[0].slug);
      }
    });
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSavedMsg('');
    try {
      const { data } = await api.post('/planner/generate', {
        citySlug,
        days: Number(days),
        travelers: Number(travelers),
        tier,
      });
      setPlan(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate itinerary');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!plan) return;
    try {
      await api.post('/planner/save', {
        title: plan.title,
        stateSlug: plan.stateSlug,
        citySlug: plan.citySlug,
        cityName: plan.cityName,
        days: plan.days,
        travelers: plan.travelers,
        tier: plan.tier,
        budgetSummary: plan.budgetSummary,
        dayPlan: plan.dayPlan,
      });
      setSavedMsg('Saved to your Profile!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save itinerary');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
          <Compass className="w-8 h-8 text-saffron-600" /> Day-Wise Trip & Budget Planner
        </h1>
        <p className="text-slate-600 mt-1">
          Build a structured day-wise itinerary with indicative budget splits from our state bands.
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="bg-white rounded-2xl border border-slate-200 p-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end shadow-sm"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Destination City</label>
          <select
            value={citySlug}
            onChange={(e) => setCitySlug(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
          >
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Days (1–14)</label>
          <input
            type="number"
            min={1}
            max={14}
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Travelers</label>
          <input
            type="number"
            min={1}
            max={20}
            value={travelers}
            onChange={(e) => setTravelers(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Budget Tier</label>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
          >
            <option value="budget">Budget</option>
            <option value="mid">Mid-range</option>
            <option value="luxury">Luxury</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-saffron-600 text-white font-semibold text-sm hover:bg-saffron-700 disabled:opacity-60"
        >
          {loading ? 'Generating...' : 'Generate Plan'}
        </button>
      </form>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      {plan && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{plan.title}</h2>
                <p className="text-xs text-amber-700 font-medium mt-1">
                  {plan.budgetSummary.label}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indiaGreen-600 text-white text-sm font-semibold hover:bg-indiaGreen-700"
              >
                <BookmarkPlus className="w-4 h-4" />
                {user ? 'Save Itinerary' : 'Login to Save'}
              </button>
            </div>

            {savedMsg && (
              <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4" /> {savedMsg}
              </div>
            )}

            <div className="grid sm:grid-cols-5 gap-3">
              <div className="sm:col-span-1 p-4 rounded-2xl bg-orange-50 border border-orange-200">
                <p className="text-xs text-saffron-800 font-semibold flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5" /> Indicative Total
                </p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">
                  ₹{plan.budgetSummary.totalEstimatedINR?.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  ₹{plan.budgetSummary.perPersonPerDayINR}/person/day
                </p>
              </div>

              {Object.entries(plan.budgetSummary.breakdownINR || {}).map(([k, v]) => (
                <div key={k} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-xs uppercase font-semibold text-slate-500">{k} (est.)</p>
                  <p className="text-lg font-bold text-slate-900 mt-1">
                    ₹{Number(v).toLocaleString('en-IN')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {Math.round((plan.budgetSummary.sharePercentages?.[k] || 0) * 100)}% assumed share
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {plan.dayPlan.map((d) => (
              <div key={d.day} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full bg-saffron-50 text-saffron-700 text-xs font-bold">
                    Day {d.day}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900">{d.theme}</h3>
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  {d.slots.map((slot, idx) => (
                    <div key={idx} className="text-sm">
                      <p className="text-xs font-bold uppercase text-indiaGreen-700">{slot.time}</p>
                      <p className="font-semibold text-slate-900">{slot.activity}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{slot.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
