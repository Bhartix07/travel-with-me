import { useState } from 'react';
import { Clock, Heart, MapPin, Ticket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { resolveAssetUrl } from '../services/api.js';

export default function AttractionCard({ attraction }) {
  const { user, toggleFavourite } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const isFav = Boolean(user?.favourites?.includes(attraction.slug));

  const handleFav = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setBusy(true);
    try {
      await toggleFavourite(attraction.slug);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      <div className="relative h-48 bg-orange-50">
        <img
          src={resolveAssetUrl(attraction.imageUrl)}
          alt={attraction.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide bg-white/90 text-slate-800 shadow-sm">
          {attraction.category}
        </span>
        <button
          type="button"
          onClick={handleFav}
          disabled={busy}
          title={isFav ? 'Remove from favourites' : 'Save to favourites'}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-sm transition-colors ${
            isFav
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-slate-700 hover:bg-rose-50 hover:text-rose-600'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
        </button>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-bold text-lg text-slate-900">{attraction.name}</h3>
        <p className="text-sm text-slate-600 mt-1 line-clamp-3 flex-1">{attraction.description}</p>
        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-start gap-1.5">
            <Clock className="w-3.5 h-3.5 mt-0.5 text-saffron-600 shrink-0" />
            <span>
              {attraction.openingHoursText} · Best: <strong>{attraction.bestTime}</strong>
            </span>
          </div>
          <div className="flex items-start gap-1.5">
            <Ticket className="w-3.5 h-3.5 mt-0.5 text-indiaGreen-600 shrink-0" />
            <span>{attraction.entryFeeText}</span>
          </div>
          {attraction.coordinates && (
            <div className="flex items-center gap-1.5 text-slate-400">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>
                ~{attraction.coordinates.lat.toFixed(3)}, {attraction.coordinates.lng.toFixed(3)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
