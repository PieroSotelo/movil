export type AuthRouteRedirect = '/login' | '/(tabs)' | null;

export function getAuthRouteRedirect(
  isAuthenticated: boolean,
  firstSegment: string | undefined,
): AuthRouteRedirect {
  const isOnLoginRoute = firstSegment === 'login';
  if (!isAuthenticated && !isOnLoginRoute) return '/login';
  if (isAuthenticated && isOnLoginRoute) return '/(tabs)';
  return null;
}
