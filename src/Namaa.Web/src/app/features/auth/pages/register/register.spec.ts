import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();
    component = TestBed.createComponent(Register).componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('rejects mismatched password confirmation', () => {
    component.form.setValue({
      fullName: 'New User',
      email: 'new@namaa.test',
      password: 'SecurePass123',
      confirmPassword: 'Different123',
    });

    expect(component.form.hasError('passwordMismatch')).toBe(true);
    component.submit();
    http.expectNone('/api/auth/register');
  });

  it('submits a valid form and redirects to login', () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.form.setValue({
      fullName: '  New User  ',
      email: 'new@namaa.test',
      password: 'SecurePass123',
      confirmPassword: 'SecurePass123',
    });

    component.submit();
    const request = http.expectOne('/api/auth/register');
    expect(request.request.body.fullName).toBe('New User');
    expect(request.request.body.email).toBe('new@namaa.test');
    request.flush({ id: 42, email: 'new@namaa.test', requiresApproval: true });
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { registered: 'true' } });
  });

  it('toggles both password visibility controls', () => {
    component.togglePasswordVisibility();
    component.toggleConfirmPasswordVisibility();
    expect(component.showPassword()).toBe(true);
    expect(component.showConfirmPassword()).toBe(true);
  });
});
