export function resolveSafeRedirect(
  raw: string | null | undefined,
  fallback = '/trainer',
): string {
  if (!raw) return fallback;
  if (!raw.startsWith('/') || raw.startsWith('//')) return fallback;
  return raw;
}

export function buildAuthPath(
  base: '/login' | '/register',
  redirect?: string | null,
): string {
  if (!redirect || !redirect.startsWith('/') || redirect.startsWith('//')) {
    return base;
  }
  return `${base}?redirect=${encodeURIComponent(redirect)}`;
}
