const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1';

export function getStoredTokens() {
  if (typeof window === 'undefined') return { accessToken: null, refreshToken: null };
  return {
    accessToken: localStorage.getItem('cd_access_token'),
    refreshToken: localStorage.getItem('cd_refresh_token'),
  };
}

export function setStoredTokens(accessToken, refreshToken) {
  if (typeof window === 'undefined') return;
  if (accessToken) localStorage.setItem('cd_access_token', accessToken);
  if (refreshToken) localStorage.setItem('cd_refresh_token', refreshToken);
}

export function clearStoredTokens() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('cd_access_token');
  localStorage.removeItem('cd_refresh_token');
  localStorage.removeItem('cd_user');
}

async function tryRefresh() {
  const { refreshToken } = getStoredTokens();
  if (!refreshToken) return null;
  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    clearStoredTokens();
    return null;
  }
  const json = await res.json();
  if (json?.data?.accessToken) {
    setStoredTokens(json.data.accessToken, json.data.refreshToken);
    localStorage.setItem('cd_user', JSON.stringify(json.data.user));
    return json.data.accessToken;
  }
  return null;
}

export async function apiRequest(path, { method = 'GET', body = null, auth = true, headers = {} } = {}) {
  const { accessToken } = getStoredTokens();
  const makeFetch = (token) =>
    fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== null ? { body: JSON.stringify(body) } : {}),
    });

  let res = await makeFetch(accessToken);
  if (res.status === 401 && auth && typeof window !== 'undefined') {
    const newToken = await tryRefresh();
    if (newToken) {
      res = await makeFetch(newToken);
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data?.details;
    throw err;
  }
  return data;
}

export function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}
