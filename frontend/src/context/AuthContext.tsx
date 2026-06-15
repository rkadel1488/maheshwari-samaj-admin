import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { User, AuthState } from '../types';
import { authApi } from '../api/auth.api';

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasRole: (...roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: { user: User; token: string } }
  | { type: 'LOGOUT' };

const ROLE_HIERARCHY: Record<string, number> = {
  SUPER_ADMIN: 4, COMMITTEE_ADMIN: 3, EDITOR: 2, VIEWER: 1,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING': return { ...state, isLoading: action.payload };
    case 'SET_USER': return { user: action.payload.user, token: action.payload.token, isAuthenticated: true, isLoading: false };
    case 'LOGOUT': return { user: null, token: null, isAuthenticated: false, isLoading: false };
    default: return state;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null, token: null, isAuthenticated: false, isLoading: true,
  });

  useEffect(() => {
    const token = localStorage.getItem('msb_token');
    const userStr = localStorage.getItem('msb_user');
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as User;
        dispatch({ type: 'SET_USER', payload: { user, token } });
      } catch {
        dispatch({ type: 'LOGOUT' });
      }
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const res = await authApi.login(email, password);
    const { token, user } = res.data.data;
    localStorage.setItem('msb_token', token);
    localStorage.setItem('msb_user', JSON.stringify(user));
    dispatch({ type: 'SET_USER', payload: { user, token } });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('msb_token');
    localStorage.removeItem('msb_user');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const hasRole = useCallback((...roles: string[]) => {
    if (!state.user) return false;
    const userLevel = ROLE_HIERARCHY[state.user.role] || 0;
    return roles.some((r) => ROLE_HIERARCHY[r] <= userLevel);
  }, [state.user]);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
