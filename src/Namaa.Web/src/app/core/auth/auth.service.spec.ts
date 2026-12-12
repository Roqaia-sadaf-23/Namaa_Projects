import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { AuthTokenResponse, NAMAA_ROLES } from './auth.models';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('uses the verified login contract and reads role claims from the returned access token', () => {
    const response = tokenResponse({ role: NAMAA_ROLES.HR, email: 'hr@namaa.test' });
    auth.login({ email: 'hr@namaa.test', password: 'test-password' }).subscribe();
    const request = http.expectOne('/api/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'hr@namaa.test', password: 'test-password' });
    request.flush(response);

    expect(auth.hasSession()).toBe(true);
    expect(auth.hasAnyRole([NAMAA_ROLES.HR])).toBe(true);
    expect(auth.email()).toBe('hr@namaa.test');
  });

  it('submits the public registration contract without creating a session', () => {
    auth.register({
      fullName: 'New User',
      email: 'new@namaa.test',
      password: 'SecurePass123',
      confirmPassword: 'SecurePass123',
    }).subscribe();

    const request = http.expectOne('/api/auth/register');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      fullName: 'New User',
      email: 'new@namaa.test',
      password: 'SecurePass123',
      confirmPassword: 'SecurePass123',
    });
    request.flush({ id: 42, email: 'new@namaa.test', requiresApproval: true });
    expect(auth.hasSession()).toBe(false);
  });

  it('rotates refresh tokens using the backend refresh contract', () => {
    const first = tokenResponse({ role: NAMAA_ROLES.ProjectManager }, 'old-refresh');
    auth.login({ email: 'pm@namaa.test', password: 'test-password' }).subscribe();
    http.expectOne('/api/auth/login').flush(first);

    let accessToken = '';
    auth.refreshAccessToken().subscribe((value) => accessToken = value);
    const request = http.expectOne('/api/auth/refresh');
    expect(request.request.body).toEqual({ refreshToken: 'old-refresh' });
    const rotated = tokenResponse({ role: NAMAA_ROLES.ProjectManager }, 'rotated-refresh');
    request.flush(rotated);
    expect(accessToken).toBe(rotated.accessToken);
  });

  it('clears local session and revokes the current refresh token on logout', () => {
    auth.login({ email: 'pm@namaa.test', password: 'test-password' }).subscribe();
    http.expectOne('/api/auth/login').flush(tokenResponse({ role: NAMAA_ROLES.ProjectManager }));

    let completed = false;
    auth.logout().subscribe({ complete: () => completed = true });
    expect(auth.hasSession()).toBe(false);
    const request = http.expectOne('/api/auth/logout');
    expect(request.request.body).toEqual({ refreshToken: 'refresh-token' });
    request.flush(null);
    expect(completed).toBe(true);
  });
});

function tokenResponse(claims: Record<string, unknown>, refreshToken = 'refresh-token'): AuthTokenResponse {
  const payload = btoa(JSON.stringify(claims)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return {
    accessToken: `header.${payload}.signature`,
    refreshToken,
    accessTokenExpiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
    refreshTokenExpiresAt: new Date(Date.now() + 6 * 24 * 60 * 60_000).toISOString(),
  };
}
