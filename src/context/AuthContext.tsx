import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/auth';
import { setUnauthorizedHandler, tokenStore } from '@/api/client';
import { usersApi } from '@/api/users';
import type { JwtPayload, LoginPayload, User, UserRole } from '@/types';
import {
  decodeJwt,
  getRoleFromPayload,
  getStorageIdFromPayload,
  getUserIdFromPayload,
  isExpired,
} from '@/utils/jwt';

interface AuthState {
  token: string | null;
  payload: JwtPayload | null;
  userId: string | null;
  storageId: string | null;
  role: UserRole | null;
  currentUser: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (data: LoginPayload) => Promise<void>;
  logout: () => void;
  refreshCurrentUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    const t = tokenStore.get();
    if (!t) return null;
    const p = decodeJwt(t);
    if (isExpired(p)) {
      tokenStore.clear();
      return null;
    }
    return t;
  });
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const navigate = useNavigate();

  const payload = useMemo(() => (token ? decodeJwt(token) : null), [token]);
  const userId = getUserIdFromPayload(payload);

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    setCurrentUser(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.clear();
      setToken(null);
      setCurrentUser(null);
    });
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    if (!userId) {
      setCurrentUser(null);
      return;
    }
    try {
      const u = await usersApi.get(userId);
      setCurrentUser(u);
    } catch {
      setCurrentUser(null);
    }
  }, [userId]);

  useEffect(() => {
    if (!token || !userId) {
      setCurrentUser(null);
      return;
    }
    refreshCurrentUser();
  }, [token, userId, refreshCurrentUser]);

  const login = useCallback(async (data: LoginPayload) => {
    setLoading(true);
    try {
      const res = await authApi.login(data);
      tokenStore.set(res.accessToken);
      setToken(res.accessToken);
    } finally {
      setLoading(false);
    }
  }, []);

  const value: AuthState = {
    token,
    payload,
    userId,
    storageId: getStorageIdFromPayload(payload),
    role: getRoleFromPayload(payload),
    currentUser,
    isAuthenticated: !!token && !isExpired(payload),
    loading,
    login,
    logout,
    refreshCurrentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
