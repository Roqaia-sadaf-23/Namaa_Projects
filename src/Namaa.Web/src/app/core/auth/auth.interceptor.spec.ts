import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';
import { AuthTokenResponse } from './auth.models';

describe('authInterceptor', () => {
  let httpClient: HttpClient;
  let http: HttpTestingController;
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    httpClient = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => http.verify());

  it('attaches a bearer token to same-origin Namaa API requests', () => {
    login();
    httpClient.get('/api/projects').subscribe();
    const request = http.expectOne('/api/projects');
    expect(request.request.headers.get('Authorization')).toBe('Bearer test-access-token');
    request.flush([]);
  });

  it('does not attach tokens to authentication endpoints or external origins', () => {
    login();
    httpClient.post('/api/auth/login', { email: 'x', password: 'y' }).subscribe();
    expect(http.expectOne('/api/auth/login').request.headers.has('Authorization')).toBe(false);
    httpClient.get('https://example.invalid/api/projects').subscribe();
    expect(http.expectOne('https://example.invalid/api/projects').request.headers.has('Authorization')).toBe(false);
  });

  function login(): void {
    auth.login({ email: 'pm@namaa.test', password: 'test-password' }).subscribe();
    http.expectOne('/api/auth/login').flush({
      accessToken: 'test-access-token', refreshToken: 'test-refresh-token',
      accessTokenExpiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
      refreshTokenExpiresAt: new Date(Date.now() + 6 * 24 * 60 * 60_000).toISOString(),
    } satisfies AuthTokenResponse);
  }
});
