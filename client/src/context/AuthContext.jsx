import { createContext, useCallback, useEffect, useState } from 'react';
import api from '../services/api.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [favouriteAttractions, setFavouriteAttractions] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('by_token');
    if (!token) {
      setUser(null);
      setFavouriteAttractions([]);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setFavouriteAttractions(data.favouriteAttractions || []);
    } catch {
      localStorage.removeItem('by_token');
      setUser(null);
      setFavouriteAttractions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('by_token', data.token);
    setUser(data.user);
    await refreshProfile();
    return data.user;
  };

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('by_token', data.token);
    setUser(data.user);
    await refreshProfile();
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('by_token');
    setUser(null);
    setFavouriteAttractions([]);
  };

  const toggleFavourite = async (attractionSlug) => {
    const { data } = await api.post(`/auth/favourites/${attractionSlug}`);
    setUser((prev) => (prev ? { ...prev, favourites: data.favourites } : prev));
    await refreshProfile();
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        favouriteAttractions,
        loading,
        login,
        register,
        logout,
        refreshProfile,
        toggleFavourite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
