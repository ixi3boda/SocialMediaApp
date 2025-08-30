
import React, { createContext, useContext, useEffect, useState } from 'react';
import api, { setAuthToken } from '../pages/api';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

function decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchMe() {
    const res = await api.get('/users/me');
    setUser(res.data);
    localStorage.setItem('user', JSON.stringify(res.data));
    return res.data;
  }

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    setAuthToken(token);
    const payload = decodeJwt(token);
    fetchMe().finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setAuthToken(data.token);
    return fetchMe();
  }

  async function register(username, email, password, role = 'USER') {
    const { data } = await api.post('/auth/register', { username, email, password, role });
    localStorage.setItem('token', data.token);
    setAuthToken(data.token);
    return fetchMe();
  }

   async function refreshMe() {
    const res = await api.get('/users/me');
    setUser(res.data);
    localStorage.setItem('user', JSON.stringify(res.data));
    return res.data;
  }

  async function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setAuthToken(null);
    setUser(null);
  }

  async function updateProfile({ name, bio, avatarFile }) {
    const form = new FormData();
    if (name) form.append('name', name);
    if (bio) form.append('bio', bio);
    if (avatarFile) form.append('avatar', avatarFile);
    const res = await api.put('/users/me', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setUser(res.data);
    localStorage.setItem('user', JSON.stringify(res.data));
    return res.data;
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout, register, refreshMe, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}
