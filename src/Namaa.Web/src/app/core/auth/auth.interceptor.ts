import { HttpContextToken, HttpErrorResponse, HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { DEVELOPMENT_AUTH_REQUEST_HEADER } from './development-auth.config';

const AUTH_RETRIED = new HttpContextToken<boolean>(() => false);

export const authInterceptor: HttpInterceptorFn = (request, next): Observable<HttpEvent<unknown>> => {
  if (!isTrustedApiRequest(request.url) || isAuthEndpoint(request.url)) return next(request);

  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.developmentMode) {
    return next(request.clone({ setHeaders: { [DEVELOPMENT_AUTH_REQUEST_HEADER]: 'enabled' } }));
  }
  const retryAfterRefresh = request.context.get(AUTH_RETRIED);
  const send = (accessToken: string, retried: boolean): Observable<HttpEvent<unknown>> => next(request.clone({
    setHeaders: { Authorization: `Bearer ${accessToken}` },
    context: request.context.set(AUTH_RETRIED, retried),
  })).pipe(catchError((error: unknown): Observable<HttpEvent<unknown>> => {
    if (!isUnauthorized(error)) return throwError(() => error);
    if (retried) {
      auth.clearSession();
      navigateToLogin(router);
      return throwError(() => error);
    }
    return auth.refreshAccessToken().pipe(
      switchMap((freshToken) => send(freshToken, true)),
      catchError((refreshError: unknown): Observable<HttpEvent<unknown>> => {
        if (isUnauthorized(refreshError)) {
          auth.clearSession();
          navigateToLogin(router);
        }
        return throwError(() => refreshError);
      }),
    );
  }));

  if (!auth.hasSession()) {
    return next(request).pipe(catchError((error: unknown): Observable<HttpEvent<unknown>> => {
      if (isUnauthorized(error)) navigateToLogin(router);
      return throwError(() => error);
    }));
  }

  if (retryAfterRefresh) {
    return auth.accessTokenForRequest().pipe(switchMap((token) => send(token, true)));
  }

  return auth.accessTokenForRequest().pipe(
    switchMap((token) => send(token, false)),
    catchError((error: unknown): Observable<HttpEvent<unknown>> => {
      if (isUnauthorized(error)) {
        auth.clearSession();
        navigateToLogin(router);
      }
      return throwError(() => error);
    }),
  );
};

function isTrustedApiRequest(requestUrl: string): boolean {
  try {
    const origin = globalThis.location?.origin;
    if (!origin) return false;
    const url = new URL(requestUrl, origin);
    return url.origin === origin && (url.pathname === '/api' || url.pathname.startsWith('/api/'));
  } catch {
    return false;
  }
}

function isAuthEndpoint(requestUrl: string): boolean {
  try {
    const origin = globalThis.location?.origin;
    if (!origin) return false;
    const url = new URL(requestUrl, origin);
    return url.origin === origin && /^\/api\/auth\/(login|register|refresh|logout)\/?$/i.test(url.pathname);
  } catch {
    return false;
  }
}

function isUnauthorized(error: unknown): error is HttpErrorResponse {
  return error instanceof HttpErrorResponse && error.status === 401;
}

function navigateToLogin(router: Router): void {
  if (router.url.startsWith('/login')) return;
  void router.navigate(['/login'], {
    queryParams: { reason: 'expired', returnUrl: router.url },
  });
}
