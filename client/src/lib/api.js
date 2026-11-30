import axios from 'axios';

const TOKEN_KEY = 'splitease.token';

// In dev, Vite proxies /api to the Express server (see vite.config.js).
// Set VITE_API_URL to point at a deployed backend instead.
const baseURL = import.meta.env.VITE_API_URL || '/api';

export const tokenStore = {
  get: () => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set: (token) => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* ignore storage failures (private mode) */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

export const api = axios.create({
  baseURL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let unauthorizedHandler = null;
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const payload = error.response?.data;
    const message =
      payload?.error?.message || payload?.message || error.message || 'Something went wrong';

    if (status === 401) {
      tokenStore.clear();
      if (unauthorizedHandler) unauthorizedHandler();
    }

    const normalized = new Error(message);
    normalized.status = status;
    normalized.details = payload?.error?.details;
    normalized.isNetworkError = !error.response;
    if (normalized.isNetworkError) {
      normalized.message = 'Cannot reach the SplitEasy server. Is the API running?';
    }
    return Promise.reject(normalized);
  }
);

/** Convenience: unwrap the `{ success, data }` envelope. */
export const unwrap = (response) => response.data.data;
