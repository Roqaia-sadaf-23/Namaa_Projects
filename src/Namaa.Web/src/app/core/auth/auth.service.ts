import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, switchMap, tap, throwError } from 'rxjs';
import {
  AuthSession,
  AuthTokenResponse,
  LoginRequest,
  NAMAA_ROLES,
  RegisterRequest,
  RegistrationResponse,
} from './auth.models';
import { isDevelopmentAuthenticationEnabled } from './development-auth.config';

const ACCESS_REFRESH_SKEW_MS = 60_000;
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';
const EMAIL_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly currentSession = signal<AuthSession | null>(null);
  private refreshInFlight: Observable<string> | null = null;

  readonly developmentMode = isDevelopmentAuthenticationEnabled();
  readonly authenticated = computed(() => this.hasSession());
  readonly roles = computed(() => this.developmentMode ? [NAMAA_ROLES.Administrator] : this.currentSession()?.roles ?? []);
  readonly email = computed(() => this.currentSession()?.email ?? null);

  login(request: LoginRequest): Observable<AuthTokenResponse> {
    return this.http.post<AuthTokenResponse>('/api/auth/login', request).pipe(
      tap((response) => this.installSession(response)),
    );
  }

  register(request: RegisterRequest): Observable<RegistrationResponse> {
    return this.http.post<RegistrationResponse>('/api/auth/register', request);
  }

  hasSession(): boolean {
    if (this.developmentMode) return true;
    const session = this.currentSession();
    if (!session) return false;
    if (session.refreshTokenExpiresAt <= Date.now()) {
      this.clearSession();
      return false;
    }
    return true;
  }

  hasAnyRole(requiredRoles: readonly string[]): boolean {
    if (this.developmentMode) return requiredRoles.length === 0 || requiredRoles.includes(NAMAA_ROLES.Administrator);
    if (requiredRoles.length === 0) return this.hasSession();
    const currentRoles = this.roles();
    return this.hasSession() && requiredRoles.some((role) => currentRoles.includes(role));
  }

  accessTokenForRequest(): Observable<string> {
    const session = this.currentSession();
    if (!session || !this.hasSession()) return throwError(() => new Error('No active Namaa session.'));
    if (session.accessTokenExpiresAt > Date.now() + ACCESS_REFRESH_SKEW_MS) return of(session.accessToken);
    return this.refreshAccessToken();
  }

  refreshAccessToken(): Observable<string> {
    if (this.refreshInFlight) return this.refreshInFlight;
    const session = this.currentSession();
    if (!session || session.refreshTokenExpiresAt <= Date.now()) {
      this.clearSession();
      return throwError(() => new Error('Namaa session has expired.'));
    }

    const request = this.http.post<AuthTokenResponse>('/api/auth/refresh', {
      refreshToken: session.refreshToken,
    }).pipe(
      tap((response) => this.installSession(response)),
      map((response) => response.accessToken),
      catchError((error: unknown) => {
        if (isUnauthorized(error)) this.clearSession();
        return throwError(() => error);
      }),
      finalize(() => { this.refreshInFlight = null; }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.refreshInFlight = request;
    return request;
  }

  logout(): Observable<void> {
    if (this.developmentMode) return of(void 0);
    const initialRefreshToken = this.currentSession()?.refreshToken;
    const pendingRefresh = this.refreshInFlight;
    this.clearSession();
    if (!initialRefreshToken) return of(void 0);

    const revoke = (refreshToken: string): Observable<void> => this.http
      .post<void>('/api/auth/logout', { refreshToken })
      .pipe(map(() => void 0), catchError(() => of(void 0)));

    if (!pendingRefresh) return revoke(initialRefreshToken);
    return pendingRefresh.pipe(
      map(() => this.currentSession()?.refreshToken ?? initialRefreshToken),
      catchError(() => of(initialRefreshToken)),
      switchMap((refreshToken) => {
        this.clearSession();
        return revoke(refreshToken);
      }),
    );
  }

  clearSession(): void {
    this.currentSession.set(null);
  }

  private installSession(response: AuthTokenResponse): void {
    const accessTokenExpiresAt = Date.parse(response.accessTokenExpiresAt);
    const refreshTokenExpiresAt = Date.parse(response.refreshTokenExpiresAt);
    if (!response.accessToken || !response.refreshToken || !Number.isFinite(accessTokenExpiresAt) || !Number.isFinite(refreshTokenExpiresAt)) {
      throw new Error('The Namaa authentication response is invalid.');
    }

    const claims = decodeJwtPayload(response.accessToken);
    const roleValue = claims['role'] ?? claims['roles'] ?? claims[ROLE_CLAIM];
    const roles = (Array.isArray(roleValue) ? roleValue : [roleValue])
      .filter((role): role is string => typeof role === 'string');
    const email = claims['email'] ?? claims[EMAIL_CLAIM];

    this.currentSession.set({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      accessTokenExpiresAt,
      refreshTokenExpiresAt,
      roles,
      email: typeof email === 'string' ? email : null,
    });
  }
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  try {
    const payload = token.split('.')[1];
    if (!payload) return {};
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return typeof parsed === 'object' && parsed !== null ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

function isUnauthorized(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'status' in error && error.status === 401;
}

export { NAMAA_ROLES } from './auth.models';
export type { NamaaRole } from './auth.models';
