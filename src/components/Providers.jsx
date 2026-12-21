'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { apiRequest, clearStoredTokens, getStoredTokens, setStoredTokens } from '@/lib/api';

const AuthContext = createContext(null);
const ToastContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function useToast() {
  return useContext(ToastContext);
}

export default function Providers({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  );

  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  useEffect(() => {
    const { accessToken } = getStoredTokens();
    const cached = typeof window !== 'undefined' ? localStorage.getItem('cd_user') : null;
    if (cached) {
      try {
        setUser(JSON.parse(cached));
      } catch {
        // ignore
      }
    }
    if (!accessToken) {
      setAuthReady(true);
      return;
    }
    apiRequest('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('cd_user', JSON.stringify(res.data));
      })
      .catch(() => {
        clearStoredTokens();
        setUser(null);
      })
      .finally(() => setAuthReady(true));
  }, []);

  const login = async (email, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password },
    });
    setStoredTokens(res.data.accessToken, res.data.refreshToken);
    localStorage.setItem('cd_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    queryClient.invalidateQueries({ queryKey: ['cart'] });
    queryClient.invalidateQueries({ queryKey: ['wishlist'] });
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      auth: false,
      body: payload,
    });
    setStoredTokens(res.data.accessToken, res.data.refreshToken);
    localStorage.setItem('cd_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    const { refreshToken } = getStoredTokens();
    await apiRequest('/auth/logout', { method: 'POST', auth: false, body: { refreshToken } }).catch(() => {});
    clearStoredTokens();
    setUser(null);
    queryClient.removeQueries({ queryKey: ['cart'] });
    queryClient.removeQueries({ queryKey: ['wishlist'] });
  };

  return (
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={{ user, authReady, login, register, logout, setUser }}>
        <ToastContext.Provider value={toast}>
          {children}
          <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`pointer-events-auto flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-luxury transition-all ${
                  t.type === 'error'
                    ? 'bg-red-800 text-cream'
                    : t.type === 'info'
                    ? 'bg-coffee text-cream border border-gold/40'
                    : 'bg-chocolate text-cream border border-gold/60'
                }`}
              >
                <i
                  className={`fa-solid ${
                    t.type === 'error'
                      ? 'fa-circle-exclamation text-red-300'
                      : 'fa-circle-check text-gold'
                  }`}
                />
                <span>{t.message}</span>
              </div>
            ))}
          </div>
        </ToastContext.Provider>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}
