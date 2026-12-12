import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService, NAMAA_ROLES } from '../../../../core/auth/auth.service';
import { LanguageService } from '../../../../core/i18n/language.service';
import { TranslationKey } from '../../../../core/i18n/translations';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  protected readonly language = inject(LanguageService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  readonly submitting = signal(false);
  readonly showPassword = signal(false);
  readonly errorKey = signal<TranslationKey | null>(null);
  readonly sessionExpired = signal(false);
  readonly registrationSubmitted = signal(false);
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.maxLength(1024)]],
  });

  constructor() {
    this.sessionExpired.set(this.route.snapshot.queryParamMap.get('reason') === 'expired');
    this.registrationSubmitted.set(this.route.snapshot.queryParamMap.get('registered') === 'true');
  }

  submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.errorKey.set(null);
    this.sessionExpired.set(false);
    const { email, password } = this.form.getRawValue();
    this.auth
      .login({ email: email.trim(), password })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.submitting.set(false);
          void this.router.navigateByUrl(this.destinationAfterLogin());
        },
        error: (error: HttpErrorResponse) => {
          this.submitting.set(false);
          const code = problemCode(error);
          this.errorKey.set(error.status === 0
            ? 'auth.login.serviceError'
            : code === 'Authentication.RegistrationPendingApproval'
              ? 'auth.login.pendingApproval'
              : 'auth.login.credentialsError');
        },
      });
  }

  t(key: TranslationKey): string {
    return this.language.translate(key);
  }
  toggleLanguage(): void {
    this.language.toggle();
  }
  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  private destinationAfterLogin(): string {
    const requested = this.route.snapshot.queryParamMap.get('returnUrl');
    if (requested?.startsWith('/') && !requested.startsWith('//')) {
      const firstSegment =
        this.router.parseUrl(requested).root.children['primary']?.segments[0]?.path;
      if (firstSegment !== 'login') return requested;
    }
    return this.auth.hasAnyRole([NAMAA_ROLES.HR]) &&
      !this.auth.hasAnyRole([NAMAA_ROLES.Administrator, NAMAA_ROLES.ProjectManager])
      ? '/hr'
      : '/dashboard';
  }
}

function problemCode(error: HttpErrorResponse): string | null {
  const body: unknown = error.error;
  return typeof body === 'object' && body !== null && 'code' in body && typeof body.code === 'string'
    ? body.code
    : null;
}
