import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:3000/api/v1';

let accessToken: string | null = null;
let refreshToken: string | null = null;

export async function loadTokens() {
  accessToken = await SecureStore.getItemAsync('accessToken');
  refreshToken = await SecureStore.getItemAsync('refreshToken');
}

export async function saveTokens(access: string, refresh: string) {
  accessToken = access;
  refreshToken = refresh;
  await SecureStore.setItemAsync('accessToken', access);
  await SecureStore.setItemAsync('refreshToken', refresh);
}

export async function clearTokens() {
  accessToken = null;
  refreshToken = null;
  await SecureStore.deleteItemAsync('accessToken');
  await SecureStore.deleteItemAsync('refreshToken');
}

async function refreshAccessToken(): Promise<boolean> {
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    accessToken = data.accessToken;
    await SecureStore.setItemAsync('accessToken', data.accessToken);
    return true;
  } catch {
    return false;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 401 && refreshToken) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers.Authorization = `Bearer ${accessToken}`;
      res = await fetch(`${API_URL}${path}`, { ...options, headers });
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'REQUEST_FAILED' }));
    throw new Error(err.error || 'REQUEST_FAILED');
  }

  return res.json();
}

export const api = {
  register: (data: { email: string; password: string; displayName?: string; locale?: string }) =>
    request<{ user: unknown; accessToken: string; refreshToken: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (email: string, password: string) =>
    request<{ user: unknown; accessToken: string; refreshToken: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  forgotPassword: (email: string) =>
    request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),

  resetPassword: (token: string, password: string) =>
    request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),

  getDashboard: () => request('/dashboard'),
  getPeople: () => request('/people'),
  getDebts: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`/debts${qs}`);
  },
  getDebt: (id: string) => request(`/debts/${id}`),
  createDebt: (data: unknown) => request('/debts', { method: 'POST', body: JSON.stringify(data) }),
  updateDebt: (id: string, data: unknown) => request(`/debts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDebt: (id: string) => request(`/debts/${id}`, { method: 'DELETE' }),
  recordPayment: (debtId: string, data: unknown) =>
    request(`/debts/${debtId}/payments`, { method: 'POST', body: JSON.stringify(data) }),
  search: (q: string, filters?: Record<string, string>) => {
    const params = new URLSearchParams({ q, ...filters });
    return request(`/search?${params}`);
  },
  getReport: (period: string) => request(`/reports/${period}`),
  getPersonScore: (id: string) => request(`/people/${id}/score`),
  getCalendar: (year: number, month: number) =>
    request(`/calendar?year=${year}&month=${month}`),
  getInsights: () => request('/ai/insights', { method: 'POST', body: '{}' }),
  syncPush: (changes: unknown[]) =>
    request('/sync/push', { method: 'POST', body: JSON.stringify({ changes }) }),
  syncPull: (since?: string) => request(`/sync/pull${since ? `?since=${since}` : ''}`),
  syncStatus: () => request('/sync/status'),
  registerDevice: (token: string, platform: string) =>
    request('/notifications/register-device', {
      method: 'POST',
      body: JSON.stringify({ token, platform }),
    }),
  deleteAccount: () => request('/auth/account', { method: 'DELETE' }),
};

export function isOnline(): boolean {
  return true;
}
