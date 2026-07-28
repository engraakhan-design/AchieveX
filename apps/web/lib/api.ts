const configuredApiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api/v1';

/**
 * Canonical API base URL.
 *
 * Accepts either:
 *   https://achievex.me
 * or:
 *   https://achievex.me/api/v1
 *
 * and always exports a base ending in /api/v1.
 */
export const API_URL = configuredApiUrl
  .replace(/\/+$/, '')
  .replace(/\/api\/v1$/, '') + '/api/v1';

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('achievex_access_token')
      : null;

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  const response = await fetch(`${API_URL}${normalizedPath}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => ({}));

  if (
    response.status === 401 &&
    typeof window !== 'undefined' &&
    !normalizedPath.startsWith('/auth/')
  ) {
    localStorage.removeItem('achievex_access_token');
  }

  if (!response.ok) {
    throw new Error(
      Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message ?? 'Request failed',
    );
  }

  return body as T;
}
