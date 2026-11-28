import { isDevMode } from '@angular/core';

export const DEVELOPMENT_AUTH_STORAGE_KEY = 'namaa.developmentAuthentication';
export const DEVELOPMENT_AUTH_REQUEST_HEADER = 'X-Namaa-Development-Authentication';

export function isDevelopmentAuthenticationEnabled(): boolean {
  if (!isDevMode() || typeof window === 'undefined') return false;

  const hostname = window.location.hostname.toLowerCase();
  if (hostname !== 'localhost' && hostname !== '127.0.0.1' && hostname !== '[::1]' && hostname !== '::1') return false;

  try {
    return window.localStorage.getItem(DEVELOPMENT_AUTH_STORAGE_KEY) === 'enabled';
  } catch {
    return false;
  }
}
