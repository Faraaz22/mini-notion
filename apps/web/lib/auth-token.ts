/**
 * Token holder so api.ts can attach the access token to requests
 * without importing the auth store (avoids circular dependency).
 * Auth store must call setAuthToken() whenever accessToken changes.
 */
let accessToken: string | null = null;

export function getAuthToken(): string | null {
  return accessToken;
}

export function setAuthToken(token: string | null): void {
  accessToken = token;
}
