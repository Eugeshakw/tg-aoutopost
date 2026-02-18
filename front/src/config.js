/**
 * API base URL for HTTP requests (axios).
 * Set REACT_APP_API_URL=https://tg.anig.pro before build for production.
 * Empty in dev — uses package.json proxy to backend.
 */
export const API_BASE_URL = process.env.REACT_APP_API_URL || '';

/**
 * WebSocket base URL (ws:// or wss://).
 * Derived from REACT_APP_API_URL: https -> wss, http -> ws.
 * Falls back to ws://localhost:8000 when REACT_APP_API_URL is not set (dev).
 */
export function getWsBaseUrl() {
  const api = process.env.REACT_APP_API_URL || '';
  if (!api) return 'ws://localhost:8000';
  try {
    const url = new URL(api);
    const protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${url.host}`;
  } catch {
    return 'ws://localhost:8000';
  }
}
