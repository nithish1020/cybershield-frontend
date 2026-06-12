import axios from 'axios';

const api = axios.create({
  baseURL: '', // Empty base URL is routed to proxy during dev and same-origin in prod
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to automatically attach authorization headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('cybershield_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle authorization errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('Unauthorized access, logging out user...');
      localStorage.removeItem('cybershield_token');
      localStorage.removeItem('cybershield_user');
      // Optional: Redirect to login page
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register') && window.location.pathname !== '/') {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
