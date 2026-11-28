import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../../core/i18n/language.service';
import { Project, ProjectStatus } from '../../../../core/models/project.model';
import { ChangeProjectStatusRequest, CreateProjectRequest, ProjectApi, UpdateProjectRequest } from '../../../../core/services/project-api';
import { TranslationKey } from '../../../../core/i18n/translations';

const STATUS_KEYS: Record<ProjectStatus, TranslationKey> = {
  0: 'project.status.0', 1: 'project.status.1', 2: 'project.status.2', 3: 'project.status.3', 4: 'project.status.4',
};

@Component({
  selector: 'app-project-list', standalone: true, imports: [ReactiveFormsModule, RouterLink], templateUrl: './project-list.html', styleUrl: './project-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectList {
  protected readonly language = inject(LanguageService);
  private readonly api = inject(ProjectApi);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  readonly projects = signal<Project[]>([]);
  readonly statuses: readonly ProjectStatus[] = [0, 1, 2, 3, 4];
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly forbidden = signal(false);
  readonly saving = signal(false);
  readonly editingProject = signal<Project | null>(null);
  readonly formOpen = signal(false);
  readonly formError = signal<TranslationKey | null>(null);
  readonly searchTerm = signal('');
  readonly filteredProjects = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase();
    return this.projects().filter((project) => project.name.toLocaleLowerCase().includes(term) || project.projectCode.toLocaleLowerCase().includes(term));
  });
  private readonly locale = computed(() => this.language.language() === 'ar' ? 'ar-SA' : 'en-US');
  readonly form = this.fb.nonNullable.group({
    customerId: [0, [Validators.required, Validators.min(1)]],
    projectCode: ['', [Validators.required, Validators.maxLength(50)]],
    name: ['', [Validators.required, Validators.maxLength(200)]],
    budgetAmount: [0, [Validators.required, Validators.min(0)]],
    description: ['', Validators.maxLength(2000)],
    location: ['', Validators.maxLength(300)],
    startDate: [''],
    endDate: [''],
  });

  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.failed.set(false); this.forbidden.set(false);
    this.api.getProjects().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (projects) => { this.projects.set(projects); this.loading.set(false); },
      error: (error: HttpErrorResponse) => { this.forbidden.set(error.status === 403); this.failed.set(true); this.loading.set(false); },
    });
  }
  setSearch(value: string): void { this.searchTerm.set(value); }
  setSearchFromEvent(event: Event): void { this.setSearch((event.target as HTMLInputElement).value); }
  openCreate(): void {
    this.form.controls.customerId.enable(); this.form.controls.projectCode.enable();
    this.editingProject.set(null); this.formError.set(null); this.form.reset({ customerId: 0, projectCode: '', name: '', budgetAmount: 0, description: '', location: '', startDate: '', endDate: '' });
    this.formOpen.set(true);
  }
  openEdit(project: Project): void {
    this.form.controls.customerId.disable(); this.form.controls.projectCode.disable();
    this.editingProject.set(project); this.formError.set(null);
    this.form.reset({ customerId: project.customerId, projectCode: project.projectCode, name: project.name, budgetAmount: project.budgetAmount, description: project.description ?? '', location: project.location ?? '', startDate: this.dateInput(project.startDate), endDate: this.dateInput(project.endDate) });
    this.formOpen.set(true);
  }
  closeForm(): void { if (!this.saving()) { this.formOpen.set(false); this.formError.set(null); } }
  save(): void {
    if (this.form.invalid || this.saving()) { this.form.markAllAsTouched(); return; }
    const project = this.editingProject(); const value = this.form.getRawValue();
    this.saving.set(true); this.formError.set(null);
    const request = project ? this.api.updateProject(project.id, {
      name: value.name.trim(), budgetAmount: value.budgetAmount, description: this.optional(value.description), location: this.optional(value.location),
      startDate: this.optional(value.startDate), endDate: this.optional(value.endDate), projectManagerId: project.projectManagerId, rowVersion: project.rowVersion,
    } satisfies UpdateProjectRequest) : this.api.createProject({
      customerId: value.customerId, projectCode: value.projectCode.trim(), name: value.name.trim(), budgetAmount: value.budgetAmount,
      sourceQuotationId: null, projectManagerId: null, description: this.optional(value.description), location: this.optional(value.location),
      startDate: this.optional(value.startDate), endDate: this.optional(value.endDate),
    } satisfies CreateProjectRequest);
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => { this.projects.update((rows) => project ? rows.map((row) => row.id === saved.id ? saved : row) : [saved, ...rows]); this.formOpen.set(false); this.saving.set(false); },
      error: (error: HttpErrorResponse) => { this.formError.set(error.status === 409 ? 'projectList.conflict' : 'projectList.saveError'); this.saving.set(false); },
    });
  }
  changeStatus(project: Project, event: Event): void {
    const status = Number((event.target as HTMLSelectElement).value);
    if (![0, 1, 2, 3, 4].includes(status) || status === project.status) return;
    const request: ChangeProjectStatusRequest = { status: status as ProjectStatus, reason: null, rowVersion: project.rowVersion };
    this.api.changeStatus(project.id, request).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (updated) => this.projects.update((rows) => rows.map((row) => row.id === updated.id ? updated : row)),
      error: () => this.load(),
    });
  }
  isInvalid(name: 'customerId' | 'projectCode' | 'name' | 'budgetAmount'): boolean { const control = this.form.controls[name]; return control.invalid && (control.touched || control.dirty); }
  private optional(value: string): string | null { const normalized = value.trim(); return normalized ? normalized : null; }
  private dateInput(value: string | null): string { return value ? value.slice(0, 10) : ''; }
  statusLabel(status: ProjectStatus): string { return this.language.translate(STATUS_KEYS[status] ?? 'project.status.unknown'); }
  statusClass(status: ProjectStatus): string { return status === 1 ? 'status-positive' : status === 2 ? 'status-warning' : status === 4 ? 'status-danger' : 'status-neutral'; }
  formatNumber(value: number): string { return new Intl.NumberFormat(this.locale()).format(value); }
  formatPercent(value: number): string { return new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 0 }).format(value / 100); }
  formatCurrency(value: number): string { return new Intl.NumberFormat(this.locale(), { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(value); }
}
