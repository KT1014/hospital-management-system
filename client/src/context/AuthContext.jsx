import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMe = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      setProfile(data.profile);
    } catch {
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  // on refresh, restore the session from the saved token
  useEffect(() => {
    if (localStorage.getItem('token')) {
      loadMe().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const saveSession = async (token) => {
    localStorage.setItem('token', token);
    await loadMe();
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    await saveSession(data.token);
    return data.user;
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    await saveSession(data.token);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, logout, reload: loadMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
