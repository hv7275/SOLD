import axios from 'axios';

// When running on local WiFi network (e.g. 192.168.1.6:5173), dynamically point to that host on port 8000
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    // If VITE_API_BASE_URL is localhost but current page is loaded from an IP address or domain,
    // adapt the hostname so mobile devices on local WiFi can reach the backend.
    if (typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      const configured = import.meta.env.VITE_API_BASE_URL;
      if (configured.includes('localhost') || configured.includes('127.0.0.1')) {
        return `http://${window.location.hostname}:8000`;
      }
    }
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined' && window.location.hostname) {
    return `http://${window.location.hostname}:8000`;
  }
  return 'http://localhost:8000';
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT access token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('trendfit_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Auto refresh token interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('trendfit_refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/api/auth/token/refresh/`, {
            refresh: refreshToken
          });
          const newAccess = res.data.access;
          localStorage.setItem('trendfit_access_token', newAccess);
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return api(originalRequest);
        } catch (refreshErr) {
          localStorage.removeItem('trendfit_access_token');
          localStorage.removeItem('trendfit_refresh_token');
          localStorage.removeItem('trendfit_user');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };
