import axios from 'axios';
import { isJwtExpired } from '../utils/jwt';

// Matches server.port=5050 in application.properties; uses relative /api in prod so Vercel rewrites proxy to Azure
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:5050');

export const UNAUTHORIZED_EVENT = 'campus_portal_unauthorized';

function isPublicAuthEndpoint(url = '') {
  return (
    url.includes('/api/auth/login') ||
    url.includes('/api/auth/register') ||
    url.includes('/api/auth/sendOtp') ||
    url.includes('/api/auth/verifyOtp')
  );
}

function isOptionalEndpoint(url = '') {
  return url.includes('/api/portal-pdfs');
}

function isOAuthGuestMode() {
  return (
    localStorage.getItem('campus_portal_oauth') === 'true' &&
    !localStorage.getItem('campus_portal_token')
  );
}

function handleUnauthorizedLogout() {
  localStorage.removeItem('campus_portal_token');
  localStorage.removeItem('campus_portal_user');
  localStorage.removeItem('campus_portal_oauth');
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
    window.location.href = '/login';
  }
}

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const url = config.url || '';
    if (isPublicAuthEndpoint(url)) {
      return config;
    }
    const token = localStorage.getItem('campus_portal_token');
    if (token) {
      if (isJwtExpired(token)) {
        handleUnauthorizedLogout();
        return Promise.reject(new Error('Session expired. Please sign in again.'));
      }
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => {
    const url = response.config?.url || '';
    // Guard against Spring Security redirecting /api/** to an HTML /login page
    if (typeof response.data === 'string' && response.data.trim().startsWith('<')) {
      const isLoginCall = url.includes('/api/auth/login');
      const isAuthCheck = url.includes('/api/auth/me');
      if (isAuthCheck && !isOAuthGuestMode()) {
        handleUnauthorizedLogout();
      }
      const message = isLoginCall
        ? 'Invalid email or password.'
        : isAuthCheck
        ? 'Session expired. Please sign in again.'
        : `Backend error on ${url} (redirected to /login). Check Spring Boot logs / Redis Serializable.`;
      const authError = new Error(message);
      authError.response = {
        status: isLoginCall || isAuthCheck ? 401 : 500,
        data: message,
      };
      return Promise.reject(authError);
    }
    return response;
  },
  (error) => {
    const url = error.config?.url || '';
    if (
      error.response?.status === 401 &&
      !isPublicAuthEndpoint(url) &&
      !isOptionalEndpoint(url) &&
      !isOAuthGuestMode()
    ) {
      handleUnauthorizedLogout();
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
