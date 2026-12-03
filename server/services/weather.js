const WEATHER_CODES = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Light snow',
  80: 'Rain showers',
  95: 'Thunderstorm',
};

export async function getCityWeather(lat, lng) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=Asia%2FKolkata`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error('Weather API unavailable');
    const data = await res.json();
    const cur = data.current || {};
    return {
      available: true,
      temperatureC: cur.temperature_2m ?? null,
      humidityPercent: cur.relative_humidity_2m ?? null,
      windKmh: cur.wind_speed_10m ?? null,
      condition: WEATHER_CODES[cur.weather_code] || 'Current conditions',
      source: 'Open-Meteo (live)',
    };
  } catch {
    return {
      available: false,
      temperatureC: null,
      humidityPercent: null,
      windKmh: null,
      condition: 'Weather service unavailable offline',
      source: 'Open-Meteo',
    };
  }
}
