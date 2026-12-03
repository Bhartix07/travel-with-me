import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';

export default function CityMap({ city, attractions = [], hotels = [] }) {
  const mapEl = useRef(null);
  const mapInstance = useRef(null);
  const [showAttractions, setShowAttractions] = useState(true);
  const [showHotels, setShowHotels] = useState(true);

  useEffect(() => {
    if (!mapEl.current || !city?.coordinates) return;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    const map = L.map(mapEl.current).setView([city.coordinates.lat, city.coordinates.lng], 12);
    mapInstance.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    // City center marker
    L.circleMarker([city.coordinates.lat, city.coordinates.lng], {
      radius: 9,
      color: '#c2410c',
      fillColor: '#f97316',
      fillOpacity: 0.9,
      weight: 2,
    })
      .addTo(map)
      .bindPopup(`<strong>${city.name}</strong><br/>City centre (approx.)`);

    if (showAttractions) {
      attractions.forEach((a) => {
        if (!a.coordinates) return;
        L.circleMarker([a.coordinates.lat, a.coordinates.lng], {
          radius: 7,
          color: '#166534',
          fillColor: '#22c55e',
          fillOpacity: 0.85,
          weight: 2,
        })
          .addTo(map)
          .bindPopup(`<strong>${a.name}</strong><br/><span style="text-transform:capitalize">${a.category}</span>`);
      });
    }

    if (showHotels && hotels.length > 0) {
      hotels.forEach((h) => {
        if (!h.coordinates) return;
        L.circleMarker([h.coordinates.lat, h.coordinates.lng], {
          radius: 7,
          color: '#1d4ed8',
          fillColor: '#60a5fa',
          fillOpacity: 0.85,
          weight: 2,
        })
          .addTo(map)
          .bindPopup(`<strong>${h.name}</strong><br/>Hotel`);
      });
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [city, attractions, hotels, showAttractions, showHotels]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
            <span className="w-3 h-3 rounded-full bg-orange-500 border border-orange-700 inline-block" />
            City Centre
          </span>
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700">
            <input
              type="checkbox"
              checked={showAttractions}
              onChange={(e) => setShowAttractions(e.target.checked)}
              className="rounded text-indiaGreen-600"
            />
            <span className="w-3 h-3 rounded-full bg-green-500 border border-green-700 inline-block" />
            Attractions ({attractions.length})
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-600">
            <input
              type="checkbox"
              checked={showHotels}
              onChange={(e) => setShowHotels(e.target.checked)}
              className="rounded text-blue-600"
            />
            <span className="w-3 h-3 rounded-full bg-blue-400 border border-blue-700 inline-block" />
            Hotels ({hotels.length} — no verified hotel source included)
          </label>
        </div>
        <span className="text-[11px] text-slate-400">Coordinates are approximate · OpenStreetMap</span>
      </div>
      <div ref={mapEl} className="w-full h-80" />
    </div>
  );
}
