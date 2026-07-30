import axios from 'axios';

// API base URL — set NEXT_PUBLIC_API_URL in .env.local
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// API Base URL loaded from NEXT_PUBLIC_API_URL

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ── Request Interceptor: attach JWT token ─────────────────
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    // Request logging suppressed for performance
    return config;
  },
  (error) => {
    console.error('[API] Request error:', error);
    return Promise.reject(error);
  }
);

// ── Response Interceptor: log errors ─────────────────────
api.interceptors.response.use(
  (response) => {
    // Uncomment if you want verbose success logging:
    // console.log(`[API] ✅ ${response.config.url} →`, response.status);
    return response;
  },
  (error) => {
    if (axios.isCancel(error) || error.name === 'CanceledError') {
      return Promise.reject(error);
    }

    const status  = error.response?.status;
    const message = error.response?.data?.message || error.message;

    if (!status) {
      // Network error (no response at all — server offline, CORS, etc.)
      console.error(`[API] 🔴 Network error on ${error.config?.url}:`, message);
    } else if (status >= 500) {
      // Server errors — real problems
      console.error(`[API] ❌ ${error.config?.url} → ${status}:`, message);
    } else if (status >= 400) {
      // Business logic errors (duplicate email, wrong password, validation, etc.)
      // These are EXPECTED — use warn, not error
      console.warn(`[API] ⚠️  ${error.config?.url} → ${status}:`, message);
    }

    if (status === 401 && typeof window !== 'undefined') {
      // Don't auto-remove token on auth endpoints (login/register)
      const isAuthRoute = error.config?.url?.includes('/auth/login') ||
                          error.config?.url?.includes('/auth/register');
      if (!isAuthRoute) {
        localStorage.removeItem('token');
      }
    }
    return Promise.reject(error);
  }
);


export default api;
