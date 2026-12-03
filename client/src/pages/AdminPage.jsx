import { useEffect, useState } from 'react';
import { Plus, Shield, Trash2, Upload } from 'lucide-react';
import api from '../services/api.js';

const TABS = ['states', 'cities', 'attractions', 'dishes', 'transports', 'contacts'];

export default function AdminPage() {
  const [tab, setTab] = useState('states');
  const [stats, setStats] = useState({});
  const [items, setItems] = useState([]);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [stateForm, setStateForm] = useState({
    name: '',
    slug: '',
    tagline: '',
    region: 'India',
    capital: '',
    bestTimeToVisit: 'October to March',
    description: '',
    wikiTitle: '',
    imageOverride: '',
    lat: '28.6139',
    lng: '77.2090',
  });

  const [cityForm, setCityForm] = useState({
    name: '',
    slug: '',
    stateSlug: 'rajasthan',
    tagline: '',
    description: '',
    bestTimeToVisit: 'October to March',
    wikiTitle: '',
    imageOverride: '',
    lat: '26.9124',
    lng: '75.7873',
  });

  const [attrForm, setAttrForm] = useState({
    name: '',
    slug: '',
    citySlug: 'jaipur',
    stateSlug: 'rajasthan',
    category: 'heritage',
    description: '',
    entryFeeText: 'Indicative: confirm at counter',
    openingHoursText: 'Indicative: morning to evening',
    bestTime: 'Morning',
    wikiTitle: '',
    imageOverride: '',
    lat: '26.9124',
    lng: '75.7873',
  });

  const [dishForm, setDishForm] = useState({
    name: '',
    slug: '',
    stateSlug: 'rajasthan',
    citySlug: 'jaipur',
    diet: 'Veg',
    description: '',
    whereToTry: '',
    wikiTitle: '',
    imageOverride: '',
  });

  const [transportEdit, setTransportEdit] = useState(null);

  const loadAll = async (activeTab = tab) => {
    setErrorMsg('');
    const [statsRes, listRes] = await Promise.all([
      api.get('/admin/stats'),
      api.get(`/admin/${activeTab}`),
    ]);
    setStats(statsRes.data.counts || {});
    setItems(listRes.data.items || []);
  };

  useEffect(() => {
    loadAll(tab);
  }, [tab]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const { data } = await api.post('/admin/upload', fd);
      setUploadedUrl(data.url);
      setStatusMsg(`Uploaded image URL: ${data.url} (paste into Image Override below)`);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Upload failed');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    try {
      let payload;
      if (tab === 'states') {
        payload = {
          ...stateForm,
          coordinates: { lat: Number(stateForm.lat), lng: Number(stateForm.lng) },
        };
      } else if (tab === 'cities') {
        payload = {
          ...cityForm,
          coordinates: { lat: Number(cityForm.lat), lng: Number(cityForm.lng) },
        };
      } else if (tab === 'attractions') {
        payload = {
          ...attrForm,
          coordinates: { lat: Number(attrForm.lat), lng: Number(attrForm.lng) },
        };
      } else if (tab === 'dishes') {
        payload = { ...dishForm };
      }
      await api.post(`/admin/${tab}`, payload);
      setStatusMsg(`Created new ${tab.slice(0, -1)} record.`);
      loadAll(tab);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to create record');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/${tab}/${id}`);
    setStatusMsg('Deleted record.');
    loadAll(tab);
  };

  const handleSaveTransport = async (e) => {
    e.preventDefault();
    if (!transportEdit) return;
    try {
      await api.put(`/admin/transports/${transportEdit._id}`, {
        slug: transportEdit.slug,
        citySlug: transportEdit.citySlug,
        stateSlug: transportEdit.stateSlug,
        cityName: transportEdit.cityName,
        overview: transportEdit.overview,
        nearestAirport: transportEdit.nearestAirport,
        nearestRailway: transportEdit.nearestRailway,
        localModes: transportEdit.localModes,
        intercityRoutes: transportEdit.intercityRoutes,
        lastVerified: transportEdit.lastVerified || new Date().toISOString().slice(0, 10),
        sourceLinks: transportEdit.sourceLinks || [],
        disclaimer: transportEdit.disclaimer,
      });
      setStatusMsg(`Updated transport verification for ${transportEdit.cityName}.`);
      setTransportEdit(null);
      loadAll('transports');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update transport');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
            <Shield className="w-7 h-7 text-amber-600" /> Admin Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Add states, cities, attractions, dishes, verify transport fares, or upload override images.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold cursor-pointer hover:bg-slate-50">
          <Upload className="w-4 h-4 text-saffron-600" /> Upload Image
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {Object.entries(stats).map(([k, v]) => (
          <div key={k} className="bg-white rounded-xl border border-slate-200 p-3 text-center">
            <p className="text-[11px] uppercase font-semibold text-slate-500">{k}</p>
            <p className="text-xl font-extrabold text-slate-900">{v}</p>
          </div>
        ))}
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {statusMsg} {uploadedUrl && <code className="ml-2 font-mono text-xs">{uploadedUrl}</code>}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              setTransportEdit(null);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize ${
              tab === t ? 'bg-saffron-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {['states', 'cities', 'attractions', 'dishes'].includes(tab) && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="font-bold text-lg text-slate-900 flex items-center gap-1.5 capitalize">
            <Plus className="w-5 h-5 text-saffron-600" /> Add {tab.slice(0, -1)}
          </h2>

          {tab === 'states' && (
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <input placeholder="Name (e.g. Uttarakhand)" required value={stateForm.name} onChange={(e) => setStateForm({ ...stateForm, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Slug (e.g. uttarakhand)" required value={stateForm.slug} onChange={(e) => setStateForm({ ...stateForm, slug: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Capital" value={stateForm.capital} onChange={(e) => setStateForm({ ...stateForm, capital: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Tagline" value={stateForm.tagline} onChange={(e) => setStateForm({ ...stateForm, tagline: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Wikipedia Title" value={stateForm.wikiTitle} onChange={(e) => setStateForm({ ...stateForm, wikiTitle: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Image Override URL" value={stateForm.imageOverride} onChange={(e) => setStateForm({ ...stateForm, imageOverride: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Lat" value={stateForm.lat} onChange={(e) => setStateForm({ ...stateForm, lat: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Lng" value={stateForm.lng} onChange={(e) => setStateForm({ ...stateForm, lng: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Description (min 10 chars)" required value={stateForm.description} onChange={(e) => setStateForm({ ...stateForm, description: e.target.value })} className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300" />
            </div>
          )}

          {tab === 'cities' && (
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <input placeholder="City Name" required value={cityForm.name} onChange={(e) => setCityForm({ ...cityForm, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="City Slug" required value={cityForm.slug} onChange={(e) => setCityForm({ ...cityForm, slug: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="State Slug (e.g. rajasthan)" required value={cityForm.stateSlug} onChange={(e) => setCityForm({ ...cityForm, stateSlug: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Tagline" value={cityForm.tagline} onChange={(e) => setCityForm({ ...cityForm, tagline: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Wikipedia Title" value={cityForm.wikiTitle} onChange={(e) => setCityForm({ ...cityForm, wikiTitle: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Image Override URL" value={cityForm.imageOverride} onChange={(e) => setCityForm({ ...cityForm, imageOverride: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Lat" value={cityForm.lat} onChange={(e) => setCityForm({ ...cityForm, lat: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Lng" value={cityForm.lng} onChange={(e) => setCityForm({ ...cityForm, lng: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Description (min 10 chars)" required value={cityForm.description} onChange={(e) => setCityForm({ ...cityForm, description: e.target.value })} className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300" />
            </div>
          )}

          {tab === 'attractions' && (
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <input placeholder="Attraction Name" required value={attrForm.name} onChange={(e) => setAttrForm({ ...attrForm, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Slug" required value={attrForm.slug} onChange={(e) => setAttrForm({ ...attrForm, slug: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="City Slug" required value={attrForm.citySlug} onChange={(e) => setAttrForm({ ...attrForm, citySlug: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="State Slug" required value={attrForm.stateSlug} onChange={(e) => setAttrForm({ ...attrForm, stateSlug: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Category (fort/beach/temple)" value={attrForm.category} onChange={(e) => setAttrForm({ ...attrForm, category: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Image Override URL" value={attrForm.imageOverride} onChange={(e) => setAttrForm({ ...attrForm, imageOverride: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Lat" value={attrForm.lat} onChange={(e) => setAttrForm({ ...attrForm, lat: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Lng" value={attrForm.lng} onChange={(e) => setAttrForm({ ...attrForm, lng: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Description (min 10 chars)" required value={attrForm.description} onChange={(e) => setAttrForm({ ...attrForm, description: e.target.value })} className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300" />
            </div>
          )}

          {tab === 'dishes' && (
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <input placeholder="Dish Name" required value={dishForm.name} onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Slug" required value={dishForm.slug} onChange={(e) => setDishForm({ ...dishForm, slug: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="State Slug" required value={dishForm.stateSlug} onChange={(e) => setDishForm({ ...dishForm, stateSlug: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Diet (Veg/Non-Veg)" value={dishForm.diet} onChange={(e) => setDishForm({ ...dishForm, diet: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Where to try" value={dishForm.whereToTry} onChange={(e) => setDishForm({ ...dishForm, whereToTry: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Image Override URL" value={dishForm.imageOverride} onChange={(e) => setDishForm({ ...dishForm, imageOverride: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300" />
              <input placeholder="Description" required value={dishForm.description} onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })} className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300" />
            </div>
          )}

          <button type="submit" className="px-5 py-2 rounded-xl bg-saffron-600 text-white text-sm font-semibold hover:bg-saffron-700">
            Save New Record
          </button>
        </form>
      )}

      {tab === 'transports' && transportEdit && (
        <form onSubmit={handleSaveTransport} className="bg-white rounded-2xl border border-amber-300 p-6 space-y-4">
          <h2 className="font-bold text-lg text-slate-900">
            Verify Fares & Sources: {transportEdit.cityName}
          </h2>
          <div className="space-y-3">
            {(transportEdit.localModes || []).map((m, idx) => (
              <div key={idx} className="grid sm:grid-cols-4 gap-2 items-center text-sm bg-slate-50 p-3 rounded-xl">
                <span className="font-semibold">{m.mode}</span>
                <input
                  type="number"
                  placeholder="Min ₹"
                  value={m.fareMin ?? ''}
                  onChange={(e) => {
                    const next = [...transportEdit.localModes];
                    next[idx] = { ...next[idx], fareMin: e.target.value ? Number(e.target.value) : null };
                    setTransportEdit({ ...transportEdit, localModes: next });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300"
                />
                <input
                  type="number"
                  placeholder="Max ₹"
                  value={m.fareMax ?? ''}
                  onChange={(e) => {
                    const next = [...transportEdit.localModes];
                    next[idx] = { ...next[idx], fareMax: e.target.value ? Number(e.target.value) : null };
                    setTransportEdit({ ...transportEdit, localModes: next });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300"
                />
                <label className="inline-flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={Boolean(m.fareVerified)}
                    onChange={(e) => {
                      const next = [...transportEdit.localModes];
                      next[idx] = { ...next[idx], fareVerified: e.target.checked };
                      setTransportEdit({ ...transportEdit, localModes: next });
                    }}
                  />
                  Fare Verified
                </label>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <input
              type="date"
              value={transportEdit.lastVerified ? String(transportEdit.lastVerified).slice(0, 10) : ''}
              onChange={(e) => setTransportEdit({ ...transportEdit, lastVerified: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300"
            />
            <input
              placeholder="Source link (e.g. https://...)"
              value={(transportEdit.sourceLinks || []).join(', ')}
              onChange={(e) =>
                setTransportEdit({
                  ...transportEdit,
                  sourceLinks: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              className="px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" className="px-4 py-2 rounded-xl bg-indiaGreen-600 text-white text-sm font-semibold">
              Save Verification
            </button>
            <button type="button" onClick={() => setTransportEdit(null)} className="px-4 py-2 rounded-xl bg-slate-200 text-sm font-semibold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name / Title</th>
                <th className="px-4 py-3">Slug / Email</th>
                <th className="px-4 py-3">Context</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {item.name || item.cityName || item.subject}
                  </td>
                  <td className="px-4 py-3 text-slate-500 font-mono text-xs">
                    {item.slug || item.email}
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">
                    {item.stateSlug || item.message?.slice(0, 60)} {item.citySlug ? `· ${item.citySlug}` : ''}
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {tab === 'transports' && (
                      <button
                        type="button"
                        onClick={() => setTransportEdit(item)}
                        className="text-xs px-3 py-1 rounded-lg bg-amber-50 text-amber-800 font-semibold hover:bg-amber-100"
                      >
                        Verify Fares
                      </button>
                    )}
                    {tab !== 'contacts' && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 inline-flex"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
