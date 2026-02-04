/**
 * API base URL: prefers runtime value (injected by server) so the same build
 * works with NEXT_PUBLIC_API_URL set at deploy time (e.g. on Render).
 */
declare global {
  interface Window {
    __API_URL__?: string;
  }
}

const DEFAULT = "http://localhost:4000";

export function getApiUrl(): string {
  if (typeof window !== "undefined" && window.__API_URL__) {
    return window.__API_URL__;
  }
  return process.env.NEXT_PUBLIC_API_URL || DEFAULT;
}
