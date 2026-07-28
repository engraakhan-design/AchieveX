const configuredApiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export const API_URL = configuredApiUrl
  .trim()
  .replace(/\/+$/, '')
  .replace(/(?:\/api\/v1)+$/i, '');

type ApiOptions = RequestInit & {
  skipAuthRefresh?: boolean;
};

function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('achievex_access_token');
  localStorage.removeItem('achievex_refresh_token');
  localStorage.removeItem('achievex_user');
  localStorage.removeItem('accessToken');
  localStorage.removeItem('token');
}

function cleanApiPath(path: string) {
  return path
    .trim()
    .replace(/^\/+/, '')
    .replace(/^(?:api\/v1\/)+/i, '');
}

async function parseResponse(response: Response) {
  return response.json().catch(() => ({}));
}

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  const refreshToken = localStorage.getItem('achievex_refresh_token');
  if (!refreshToken) return null;

  const response = await fetch(`${API_URL}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  const body = await parseResponse(response);

  if (!response.ok || !body?.accessToken) {
    clearSession();
    return null;
  }

  localStorage.setItem('achievex_access_token', body.accessToken);

  if (body.refreshToken) {
    localStorage.setItem('achievex_refresh_token', body.refreshToken);
  }

  return body.accessToken as string;
}

export async function api<T>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const cleanPath = cleanApiPath(path);
  const isAuthEndpoint = cleanPath.startsWith('auth/');

  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('achievex_access_token') ??
        localStorage.getItem('accessToken') ??
        localStorage.getItem('token')
      : null;

  const request = (accessToken: string | null) =>
    fetch(`${API_URL}/api/v1/${cleanPath}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...options.headers,
      },
    });

  let response = await request(token);

  if (
    response.status === 401 &&
    !isAuthEndpoint &&
    !options.skipAuthRefresh &&
    typeof window !== 'undefined'
  ) {
    const refreshedToken = await refreshAccessToken();

    if (refreshedToken) {
      response = await request(refreshedToken);
    }
  }

  const body = await parseResponse(response);

  if (!response.ok) {
    if (response.status === 401 && typeof window !== 'undefined') {
      clearSession();

      if (!isAuthEndpoint) {
        window.location.href = '/login';
      }
    }

    throw new Error(
      Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message ?? 'Request failed',
    );
  }

  return body as T;
}

export { clearSession };
