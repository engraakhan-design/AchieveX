const configuredApiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

/**
 * Canonical server root without any trailing /api/v1 segments.
 * Handles values such as:
 *   https://achievex.me
 *   https://achievex.me/api/v1
 *   https://achievex.me/api/v1/api/v1
 */
export const API_URL = configuredApiUrl
  .trim()
  .replace(/\/+$/, '')
  .replace(/(?:\/api\/v1)+$/i, '');

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('achievex_access_token') ??
        localStorage.getItem('accessToken') ??
        localStorage.getItem('token')
      : null;

  const cleanPath = path
    .trim()
    .replace(/^\/+/, '')
    .replace(/^(?:api\/v1\/)+/i, '');

  const response = await fetch(`${API_URL}/api/v1/${cleanPath}`, {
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
    !cleanPath.startsWith('auth/')
  ) {
    localStorage.removeItem('achievex_access_token');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('token');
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
