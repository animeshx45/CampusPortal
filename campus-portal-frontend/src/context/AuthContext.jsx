import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { UNAUTHORIZED_EVENT } from '../api/axiosClient';
import { authApi } from '../api/endpoints';
import { ROLES } from '../models/entities';
import { getTokenRemainingMs, isJwtExpired, parseJwt } from '../utils/jwt';

const AuthContext = createContext(null);

const TOKEN_KEY = 'campus_portal_token';
const USER_KEY = 'campus_portal_user';
const OAUTH_KEY = 'campus_portal_oauth';

function normalizeRole(role) {
  if (!role) return ROLES.STUDENT;
  return String(role).replace(/^ROLE_/i, '').trim().toUpperCase();
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (saved && isJwtExpired(saved)) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(OAUTH_KEY);
      return null;
    }
    return saved;
  });

  const [oauthSession, setOauthSession] = useState(
    () => localStorage.getItem(OAUTH_KEY) === 'true'
  );

  const [user, setUser] = useState(() => {
    try {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (savedToken && isJwtExpired(savedToken)) {
        return null;
      }
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(true);

  const persistUser = (userData) => {
    const normalized = userData
      ? { ...userData, role: normalizeRole(userData.role) }
      : null;
    setUser(normalized);
    if (normalized) {
      localStorage.setItem(USER_KEY, JSON.stringify(normalized));
    } else {
      localStorage.removeItem(USER_KEY);
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(OAUTH_KEY);
    setToken(null);
    setOauthSession(false);
    setUser(null);
  }, []);

  // Listen for 401 / expired-JWT notifications from axiosClient
  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [logout]);

  // Automatically log out at the exact moment the JWT expires while tab is open
  useEffect(() => {
    if (!token) return;
    const remainingMs = getTokenRemainingMs(token);
    if (remainingMs == null) return;
    const delay = Math.max(0, remainingMs);
    const timer = setTimeout(() => {
      logout();
    }, delay);
    return () => clearTimeout(timer);
  }, [token, logout]);

  useEffect(() => {
    const initAuth = async () => {
      // Handle OAuth2 redirect (?token=... or ?oauth=success)
      const params = new URLSearchParams(window.location.search);
      const oauthToken = params.get('token');
      const oauthSuccess = params.get('oauth') === 'success';

      if (oauthToken) {
        if (isJwtExpired(oauthToken)) {
          logout();
          window.history.replaceState({}, '', window.location.pathname);
          setLoading(false);
          return;
        }
        localStorage.setItem(TOKEN_KEY, oauthToken);
        localStorage.removeItem(OAUTH_KEY);
        setToken(oauthToken);
        setOauthSession(false);
        window.history.replaceState({}, '', window.location.pathname);
      } else if (oauthSuccess) {
        localStorage.setItem(OAUTH_KEY, 'true');
        setOauthSession(true);
        window.history.replaceState({}, '', window.location.pathname);
      }

      const activeToken = oauthToken || localStorage.getItem(TOKEN_KEY);
      const hasOAuthSession = oauthSuccess || localStorage.getItem(OAUTH_KEY) === 'true';

      if (activeToken && isJwtExpired(activeToken)) {
        logout();
        setLoading(false);
        return;
      }

      if (!activeToken && hasOAuthSession) {
        persistUser({
          name: 'Student',
          email: 'student@oauth',
          role: ROLES.STUDENT,
          branch: '',
          cgpa: null,
          graduation_year: null,
        });
        setLoading(false);
        return;
      }

      if (!activeToken) {
        setLoading(false);
        return;
      }

      const claims = activeToken ? parseJwt(activeToken) : null;
      try {
        // Fetch full user from GET /api/auth/me
        const res = await authApi.getMe();
        if (res?.data && typeof res.data === 'object') {
          persistUser(res.data);
        }
      } catch (err) {
        if (err?.response?.status === 401 && !oauthToken) {
          logout();
          return;
        }
        // Fallback: use cached profile, JWT claims, or guest Student mode for OAuth
        const cached = (() => {
          try {
            return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
          } catch {
            return null;
          }
        })();

        if (cached && (!claims?.sub || cached.email === claims.sub)) {
          persistUser({
            ...cached,
            role: claims?.role || cached.role || ROLES.STUDENT,
          });
        } else if (claims?.sub) {
          persistUser({
            name: claims.name || claims.sub.split('@')[0],
            email: claims.sub,
            role: claims.role || ROLES.STUDENT,
            branch: claims.branch || '',
            cgpa: claims.cgpa || null,
            graduation_year: claims.graduation_year || null,
          });
        } else if (hasOAuthSession) {
          persistUser({
            name: 'Student',
            email: 'student@oauth',
            role: ROLES.STUDENT,
            branch: '',
            cgpa: null,
            graduation_year: null,
          });
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [logout]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });

    // Backend Contollers.java currently returns a raw JWT String,
    // or { token, user } if updated. Support both formats.
    const rawData = res.data;
    const rawToken = typeof rawData === 'string' ? rawData : rawData?.token;
    const jwtToken = typeof rawToken === 'string' ? rawToken.trim() : '';

    if (!jwtToken || jwtToken.split('.').length !== 3) {
      throw new Error('Invalid email or password.');
    }

    localStorage.setItem(TOKEN_KEY, jwtToken);
    localStorage.removeItem(OAUTH_KEY);

    const claims = parseJwt(jwtToken);

    if (typeof rawData === 'object' && rawData.user) {
      persistUser(rawData.user);
      setOauthSession(false);
      setToken(jwtToken);
      return rawData.user;
    }

    try {
      const meRes = await authApi.getMe();
      if (meRes?.data && typeof meRes.data === 'object') {
        persistUser(meRes.data);
        setOauthSession(false);
        setToken(jwtToken);
        return meRes.data;
      }
    } catch (err) {
      // If /api/auth/me itself failed with 401, stop login and surface a clear message
      if (err?.response?.status === 401) {
        logout();
        throw new Error('Authentication failed. Please verify your credentials.');
      }
    }

    const cached = (() => {
      try {
        return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      } catch {
        return null;
      }
    })();

    const fallbackUser =
      cached && cached.email === email
        ? cached
        : {
            name: email.split('@')[0],
            email,
            role: claims?.role || ROLES.STUDENT,
            branch: '',
            cgpa: null,
            graduation_year: null,
          };

    persistUser(fallbackUser);
    setOauthSession(false);
    setToken(jwtToken);
    return fallbackUser;
  };

  const register = async (userPayload) => {
    const payload = {
      ...userPayload,
      cgpa: userPayload.cgpa ? Number(userPayload.cgpa) : null,
      graduation_year: userPayload.graduation_year ? Number(userPayload.graduation_year) : null,
    };
    const res = await authApi.register(payload);
    if (res?.data && typeof res.data === 'object') {
      const { password: _ignored, ...safeUser } = res.data;
      persistUser(safeUser);
    }
    return res.data;
  };

  const updateLocalUser = (updates) => {
    const merged = { ...(user || {}), ...updates };
    persistUser(merged);
  };

  const hasRole = (...allowedRoles) => {
    if (!user?.role) return false;
    const current = normalizeRole(user.role);
    return allowedRoles.map(normalizeRole).includes(current);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token) || oauthSession,
        loading,
        login,
        register,
        logout,
        hasRole,
        updateLocalUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
