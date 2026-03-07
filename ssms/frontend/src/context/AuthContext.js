// ============================================================
// AUTH CONTEXT
// Manages login state across the entire application
// ============================================================
import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Set axios base URL and token header
  axios.defaults.baseURL = API_BASE_URL;

  useEffect(() => {
    // On app load, check if token is saved
    const token    = localStorage.getItem('ssms_token');
    const userData = localStorage.getItem('ssms_user');
    if (token && userData) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  async function login(email, password) {
    const res = await axios.post('/api/auth/login', { email, password });
    const { token, user: userData } = res.data;

    // Save to localStorage
    localStorage.setItem('ssms_token', token);
    localStorage.setItem('ssms_user', JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
    return userData;
  }

  function logout() {
    localStorage.removeItem('ssms_token');
    localStorage.removeItem('ssms_user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
