import axios from 'axios';

const baseRoot = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const api = axios.create({
  baseURL: baseRoot ? `${baseRoot}/api` : '/api',
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('by_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads') && baseRoot) {
    return `${baseRoot}${url}`;
  }
  return url;
}

export default api;
