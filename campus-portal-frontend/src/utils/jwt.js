/**
 * Safely decode a JWT payload without external dependencies.
 */
export function parseJwt(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/**
 * Returns true if the JWT is malformed or has an `exp` claim in the past.
 */
export function isJwtExpired(token) {
  if (!token || typeof token !== 'string' || token.split('.').length !== 3) return true;
  const claims = parseJwt(token);
  if (!claims) return true;
  if (!claims.exp) return false;
  return claims.exp * 1000 <= Date.now();
}

/**
 * Milliseconds remaining until JWT expiration, or null if no `exp` claim.
 */
export function getTokenRemainingMs(token) {
  const claims = parseJwt(token);
  if (!claims?.exp) return null;
  return claims.exp * 1000 - Date.now();
}
