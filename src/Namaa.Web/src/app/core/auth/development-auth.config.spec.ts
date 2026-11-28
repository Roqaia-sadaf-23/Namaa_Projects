import { DEVELOPMENT_AUTH_STORAGE_KEY, isDevelopmentAuthenticationEnabled } from './development-auth.config';

describe('development authentication opt-in', () => {
  beforeEach(() => window.localStorage.removeItem(DEVELOPMENT_AUTH_STORAGE_KEY));
  afterEach(() => window.localStorage.removeItem(DEVELOPMENT_AUTH_STORAGE_KEY));

  it('remains off without the explicit browser flag', () => {
    expect(isDevelopmentAuthenticationEnabled()).toBe(false);
  });

  it('honors the explicit flag only for the local development app', () => {
    expect(['localhost', '127.0.0.1', '[::1]', '::1']).toContain(window.location.hostname.toLowerCase());
    window.localStorage.setItem(DEVELOPMENT_AUTH_STORAGE_KEY, 'enabled');
    expect(isDevelopmentAuthenticationEnabled()).toBe(true);
  });
});
