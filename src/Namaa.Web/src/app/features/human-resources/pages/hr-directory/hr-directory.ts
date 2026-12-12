import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { LanguageService } from '../../../../core/i18n/language.service';
import { TranslationKey } from '../../../../core/i18n/translations';
import { UpdateUserRequest, UserRecord } from '../../../../core/models/user.model';
import { UserApi } from '../../../../core/services/user-api';
import { RoleApi } from '../../../../core/services/role-api';
import { RoleRecord, SaveRoleRequest } from '../../../../core/models/role.model';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
  selector: 'app-hr-directory',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './hr-directory.html',
  styleUrl: './hr-directory.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HrDirectory {
  protected readonly language = inject(LanguageService);
  private readonly api = inject(UserApi);
  private readonly roleApi = inject(RoleApi);
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  readonly users = signal<UserRecord[]>([]);
  readonly roles = signal<RoleRecord[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly forbidden = signal(false);
  readonly saving = signal(false);
  readonly searchTerm = signal('');
  readonly statusFilter = signal<'all' | 'active' | 'inactive'>('all');
  readonly editingUser = signal<UserRecord | null>(null);
  readonly saveSuccess = signal(false);
  readonly saveError = signal<TranslationKey | null>(null);
  readonly approvingUserId = signal<number | null>(null);
  readonly approvalSuccess = signal(false);
  readonly approvalError = signal(false);
  readonly canManageRoles = computed(() => this.auth.hasAnyRole(['Administrator']));
  readonly editingRole = signal<RoleRecord | null>(null);
  readonly roleEditorOpen = signal(false);
  readonly roleSaving = signal(false);
  readonly roleSaveSuccess = signal(false);
  readonly roleSaveError = signal<TranslationKey | null>(null);
  private readonly roleNames = computed(
    () => new Map(this.roles().map((role) => [role.id, role.name])),
  );

  readonly activeCount = computed(() => this.users().filter((user) => user.isActive).length);
  readonly inactiveCount = computed(() => this.users().length - this.activeCount());
  readonly roleCount = computed(() => new Set(this.users().map((user) => user.roleId)).size);
  readonly filteredUsers = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase();
    return this.users().filter((user) => {
      const matchesText =
        !term ||
        [user.fullName, user.email ?? '', user.phoneNumber ?? ''].some((value) =>
          value.toLocaleLowerCase().includes(term),
        );
      const matchesStatus =
        this.statusFilter() === 'all' ||
        (this.statusFilter() === 'active' ? user.isActive : !user.isActive);
      return matchesText && matchesStatus;
    });
  });

  readonly form = this.fb.group(
    {
      fullName: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(200)]),
      email: this.fb.nonNullable.control('', [Validators.email, Validators.maxLength(254)]),
      phoneNumber: this.fb.nonNullable.control('', [Validators.maxLength(30)]),
      roleId: this.fb.nonNullable.control(0, [Validators.min(1)]),
      isActive: this.fb.nonNullable.control(true),
      rowVersion: this.fb.nonNullable.control({ value: '', disabled: true }),
    },
    {
      validators: (group) =>
        group.get('email')?.value?.trim() || group.get('phoneNumber')?.value?.trim()
          ? null
          : { contactRequired: true },
    },
  );
  readonly roleForm = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(30)]),
    description: this.fb.nonNullable.control('', [Validators.maxLength(250)]),
  });

  constructor() {
    this.load();
    if (this.canManageRoles()) {
      this.roleApi
        .getRoles()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({ next: (roles) => this.roles.set(roles), error: () => this.roles.set([]) });
    }
  }
  t(key: TranslationKey): string {
    return this.language.translate(key);
  }
  load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.forbidden.set(false);
    this.api
      .getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (users) => {
          this.users.set(users);
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.forbidden.set(error.status === 403);
          this.failed.set(true);
          this.loading.set(false);
        },
      });
  }
  setSearch(value: string): void {
    this.searchTerm.set(value);
  }
  setSearchFromEvent(event: Event): void {
    this.setSearch((event.target as HTMLInputElement).value);
  }
  setStatus(value: string): void {
    this.statusFilter.set(value === 'active' || value === 'inactive' ? value : 'all');
  }
  setStatusFromEvent(event: Event): void {
    this.setStatus((event.target as HTMLSelectElement).value);
  }
  beginEdit(user: UserRecord): void {
    this.editingUser.set(user);
    this.saveSuccess.set(false);
    this.saveError.set(null);
    this.form.reset({
      fullName: user.fullName,
      email: user.email ?? '',
      phoneNumber: user.phoneNumber ?? '',
      roleId: user.roleId,
      isActive: user.isActive,
      rowVersion: user.rowVersion,
    });
  }
  approveRegistration(user: UserRecord): void {
    if (!this.canManageRoles() || user.isApproved || this.approvingUserId() !== null) return;
    this.approvingUserId.set(user.id);
    this.approvalSuccess.set(false);
    this.approvalError.set(false);
    this.api.approveRegistration(user.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (approved) => {
          this.users.update((users) =>
            users.map((item) => item.id === approved.id ? approved : item));
          this.approvingUserId.set(null);
          this.approvalSuccess.set(true);
        },
        error: () => {
          this.approvingUserId.set(null);
          this.approvalError.set(true);
        },
      });
  }
  cancelEdit(): void {
    this.editingUser.set(null);
    this.saveError.set(null);
    this.saveSuccess.set(false);
  }
  save(): void {
    const user = this.editingUser();
    if (!user) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const request: UpdateUserRequest = {
      roleId: value.roleId,
      fullName: value.fullName.trim(),
      email: value.email.trim() || null,
      phoneNumber: value.phoneNumber.trim() || null,
      isActive: value.isActive,
      rowVersion: value.rowVersion,
    };
    this.saving.set(true);
    this.saveError.set(null);
    this.saveSuccess.set(false);
    this.api
      .updateUser(user.id, request)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.users.update((users) =>
            users.map((item) => (item.id === updated.id ? updated : item)),
          );
          this.editingUser.set(updated);
          this.saving.set(false);
          this.saveSuccess.set(true);
          this.form.reset({
            fullName: updated.fullName,
            email: updated.email ?? '',
            phoneNumber: updated.phoneNumber ?? '',
            roleId: updated.roleId,
            isActive: updated.isActive,
            rowVersion: updated.rowVersion,
          });
        },
        error: (error: HttpErrorResponse) => {
          this.saveError.set(error.status === 409 ? 'hr.conflict' : 'hr.validationError');
          this.saving.set(false);
        },
      });
  }
  formatDate(value: string): string {
    return new Intl.DateTimeFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', {
      dateStyle: 'medium',
    }).format(new Date(value));
  }
  isInvalid(name: 'fullName' | 'email' | 'phoneNumber'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }
  roleName(roleId: number): string {
    return this.roleNames().get(roleId) ?? String(roleId);
  }

  beginCreateRole(): void {
    this.roleEditorOpen.set(true);
    this.editingRole.set(null);
    this.roleSaveError.set(null);
    this.roleSaveSuccess.set(false);
    this.roleForm.reset({ name: '', description: '' });
  }

  beginEditRole(role: RoleRecord): void {
    this.roleEditorOpen.set(true);
    this.editingRole.set(role);
    this.roleSaveError.set(null);
    this.roleSaveSuccess.set(false);
    this.roleForm.reset({ name: role.name, description: role.description ?? '' });
  }

  cancelRoleEdit(): void {
    this.roleEditorOpen.set(false);
    this.editingRole.set(null);
    this.roleSaveError.set(null);
    this.roleSaveSuccess.set(false);
    this.roleForm.reset({ name: '', description: '' });
  }

  saveRole(): void {
    if (!this.canManageRoles()) return;
    if (this.roleForm.invalid) {
      this.roleForm.markAllAsTouched();
      return;
    }
    const value = this.roleForm.getRawValue();
    const request: SaveRoleRequest = {
      name: value.name.trim(),
      description: value.description.trim() || null,
    };
    const role = this.editingRole();
    this.roleSaving.set(true);
    this.roleSaveError.set(null);
    this.roleSaveSuccess.set(false);
    const save = role
      ? this.roleApi.updateRole(role.id, request)
      : this.roleApi.createRole(request);
    save.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.roles.update((roles) =>
          roles.some((item) => item.id === saved.id)
            ? roles.map((item) => (item.id === saved.id ? saved : item))
            : [...roles, saved],
        );
        this.editingRole.set(saved);
        this.roleEditorOpen.set(true);
        this.roleSaving.set(false);
        this.roleSaveSuccess.set(true);
        this.roleForm.reset({ name: saved.name, description: saved.description ?? '' });
      },
      error: (error: HttpErrorResponse) => {
        this.roleSaveError.set(error.status === 403 ? 'common.forbidden' : 'hr.roleSaveError');
        this.roleSaving.set(false);
      },
    });
  }
}
