import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { api, ApiError } from '../lib/api';

export interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (body: { email: string; password: string }) => Promise<User>;
  register: (body: { name: string; email: string; password: string }) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);
const ME = ['auth', 'me'] as const;

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const me = useQuery({
    queryKey: ME,
    queryFn: () =>
      api<User>('/auth/me').catch((e) => {
        if (e instanceof ApiError && e.status === 401) return null;
        throw e;
      }),
    staleTime: 5 * 60_000,
    retry: false,
  });

  const onUser = (u: User) => qc.setQueryData(ME, u);
  const login = useMutation({
    mutationFn: (b: { email: string; password: string }) =>
      api<User>('/auth/login', { method: 'POST', json: b }),
    onSuccess: onUser,
  });
  const register = useMutation({
    mutationFn: (b: { name: string; email: string; password: string }) =>
      api<User>('/auth/register', { method: 'POST', json: b }),
    onSuccess: onUser,
  });
  const logout = useMutation({
    mutationFn: () => api<void>('/auth/logout', { method: 'POST' }),
    onSuccess: () => {
      qc.setQueryData(ME, null);
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
    },
  });

  const value = useMemo<AuthState>(
    () => ({
      user: me.data ?? null,
      loading: me.isPending,
      login: login.mutateAsync,
      register: register.mutateAsync,
      logout: logout.mutateAsync,
    }),
    [me.data, me.isPending, login.mutateAsync, register.mutateAsync, logout.mutateAsync],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
