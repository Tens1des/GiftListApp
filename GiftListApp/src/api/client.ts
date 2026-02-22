import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE } from '../config';

const TOKEN_KEY = '@giftlist_token';

export async function getStoredToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setStoredToken(token: string | null): Promise<void> {
  if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  else await AsyncStorage.removeItem(TOKEN_KEY);
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await getStoredToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function api<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const headers = { ...(await getAuthHeaders()), ...(options.headers as Record<string, string>) };
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  const data = text ? (JSON.parse(text) as T) : (null as T);
  if (!res.ok) throw new Error((data as { error?: string })?.error || res.statusText || 'Request failed');
  return data;
}

export const auth = {
  register: (email: string, password: string) =>
    api<{ token: string; userId: string; email: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    api<{ token: string; userId: string; email: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  me: () => api<{ id: string; email: string }>('/api/auth/me'),
};

export const lists = {
  getAll: () => api<Array<{ id: string; title: string; occasion: string | null; shareId: string; createdAt: number }>>('/api/lists'),
  getOne: (id: string) =>
    api<{
      id: string;
      title: string;
      occasion: string | null;
      shareId: string;
      createdAt: number;
      items: Array<{
        id: string;
        title: string;
        url: string | null;
        price: number | null;
        imageUrl: string | null;
        reserved: boolean;
        contributedTotal: number;
      }>;
    }>(`/api/lists/${id}`),
  create: (title: string, occasion?: string) =>
    api<{ id: string; title: string; occasion: string | null; shareId: string }>('/api/lists', {
      method: 'POST',
      body: JSON.stringify({ title, occasion }),
    }),
  update: (id: string, data: { title?: string; occasion?: string }) =>
    api(`/api/lists/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => api(`/api/lists/${id}`, { method: 'DELETE' }),
};

export const items = {
  create: (listId: string, data: { title: string; url?: string; price?: number; imageUrl?: string }) =>
    api<{ id: string; listId: string; title: string; url: string | null; price: number | null; imageUrl: string | null }>(
      '/api/items',
      { method: 'POST', body: JSON.stringify({ listId, ...data }) }
    ),
  update: (id: string, data: { title?: string; url?: string; price?: number; imageUrl?: string }) =>
    api(`/api/items/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) => api(`/api/items/${id}`, { method: 'DELETE' }),
};

export const share = {
  getByShareId: (shareId: string) =>
    api<{
      id: string;
      title: string;
      occasion: string | null;
      shareId: string;
      items: Array<{
        id: string;
        title: string;
        url: string | null;
        price: number | null;
        imageUrl: string | null;
        reserved: boolean;
        reservedBy?: string | null;
        contributedTotal: number;
      }>;
    }>(`/api/share/by/${shareId}`),
  reserve: (shareId: string, itemId: string, guestName?: string) =>
    api<{ reserved: boolean }>(`/api/share/by/${shareId}/reserve/${itemId}`, {
      method: 'POST',
      body: JSON.stringify({ guestName: guestName || undefined }),
    }),
  unreserve: (shareId: string, itemId: string) =>
    api<{ unreserved: boolean }>(`/api/share/by/${shareId}/unreserve/${itemId}`, { method: 'POST' }),
  contribute: (shareId: string, itemId: string, amount: number, guestName?: string) =>
    api<{ contributed: boolean; total: number }>(`/api/share/by/${shareId}/contribute/${itemId}`, {
      method: 'POST',
      body: JSON.stringify({ amount, guestName: guestName || undefined }),
    }),
};

export const scrape = {
  fetchUrl: (url: string) =>
    api<{ title?: string; imageUrl?: string; price?: number }>('/api/fetch-url', {
      method: 'POST',
      body: JSON.stringify({ url }),
    }),
};
