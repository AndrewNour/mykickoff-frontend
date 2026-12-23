import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('mykickoff-auth');
    if (raw) {
      const parsed = JSON.parse(raw);
      const token = parsed?.state?.accessToken;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {
    // ignore
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true;
      try {
        const raw = localStorage.getItem('mykickoff-auth');
        const parsed = raw ? JSON.parse(raw) : null;
        const refreshToken = parsed?.state?.refreshToken;
        if (refreshToken) {
          const { data } = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
          parsed.state.accessToken = data.accessToken;
          parsed.state.refreshToken = data.refreshToken;
          localStorage.setItem('mykickoff-auth', JSON.stringify(parsed));
          original.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(original);
        }
      } catch {
        // refresh failed
      }
    }
    return Promise.reject(error);
  }
);
