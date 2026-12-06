import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('sahulat_token')));

  const refresh = useCallback(async () => {
    if (!localStorage.getItem('sahulat_token')) { setUser(null); setLoading(false); return; }
    try { setUser((await api.get('/auth/me')).data.user); } catch { setUser(null); } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    refresh();
    const out = () => setUser(null);
    window.addEventListener('sahulat:logout', out);
    return () => window.removeEventListener('sahulat:logout', out);
  }, [refresh]);

  const finish = (data) => { localStorage.setItem('sahulat_token', data.token); setUser(data.user); return data.user; };
  const value = useMemo(() => ({
    user, loading, refresh, setUser,
    login: async (email, password) => finish((await api.post('/auth/login', { email, password })).data),
    register: async (payload) => finish((await api.post('/auth/register', payload)).data),
    logout: () => { localStorage.removeItem('sahulat_token'); setUser(null); },
  }), [user, loading, refresh]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
