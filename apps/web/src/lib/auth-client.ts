export interface StoredAuthUser {
  id: string;
  email: string;
  fullName: string;
  role: 'CUSTOMER' | 'HOTEL_OWNER' | 'ADMIN' | 'SUPER_ADMIN';
  isEmailVerified: boolean;
}

const TOKEN_KEY = 'stayease_access_token';
const USER_KEY = 'stayease_user';

export function saveAuthSession(accessToken: string, user: StoredAuthUser): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): StoredAuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredAuthUser;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getAuthHeaders(): HeadersInit {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchWithAuth(input: string, init?: RequestInit): Promise<Response> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
  const res = await fetch(input, {
    ...init,
    credentials: 'include',
    headers: {
      ...getAuthHeaders(),
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 401) {
    const refreshRes = await fetch(`${apiUrl}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (refreshRes.ok) {
      const json = (await refreshRes.json()) as { accessToken?: string };
      if (json.accessToken && typeof window !== 'undefined') {
        localStorage.setItem(TOKEN_KEY, json.accessToken);
        return fetch(input, {
          ...init,
          credentials: 'include',
          headers: {
            Authorization: `Bearer ${json.accessToken}`,
            ...(init?.headers ?? {}),
          },
        });
      }
    }
  }

  return res;
}

export function getDashboardPathForRole(role: StoredAuthUser['role']): string {
  if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
    return '/admin';
  }
  if (role === 'HOTEL_OWNER') {
    return '/partner';
  }
  return '/dashboard';
}
