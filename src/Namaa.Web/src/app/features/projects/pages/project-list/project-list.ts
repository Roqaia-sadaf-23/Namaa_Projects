import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { LanguageService } from '../../../../core/i18n/language.service';
import { Project, ProjectStatus } from '../../../../core/models/project.model';
import { ProjectApi } from '../../../../core/services/project-api';
import { TranslationKey } from '../../../../core/i18n/translations';

const STATUS_KEYS: Record<ProjectStatus, TranslationKey> = {
  0: 'project.status.0', 1: 'project.status.1', 2: 'project.status.2', 3: 'project.status.3', 4: 'project.status.4',
};

@Component({
  selector: 'app-project-list', standalone: true, templateUrl: './project-list.html', styleUrl: './project-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectList {
  protected readonly language = inject(LanguageService);
  private readonly api = inject(ProjectApi);
  private readonly destroyRef = inject(DestroyRef);
  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly forbidden = signal(false);
  readonly searchTerm = signal('');
  readonly filteredProjects = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase();
    return this.projects().filter((project) => project.name.toLocaleLowerCase().includes(term) || project.projectCode.toLocaleLowerCase().includes(term));
  });
  private readonly locale = computed(() => this.language.language() === 'ar' ? 'ar-SA' : 'en-US');

  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.failed.set(false); this.forbidden.set(false);
    this.api.getProjects().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (projects) => { this.projects.set(projects); this.loading.set(false); },
      error: (error: HttpErrorResponse) => { this.forbidden.set(error.status === 403); this.failed.set(true); this.loading.set(false); },
    });
  }
  setSearch(value: string): void { this.searchTerm.set(value); }
  statusLabel(status: ProjectStatus): string { return this.language.translate(STATUS_KEYS[status] ?? 'project.status.unknown'); }
  statusClass(status: ProjectStatus): string { return status === 1 ? 'status-positive' : status === 2 ? 'status-warning' : status === 4 ? 'status-danger' : 'status-neutral'; }
  formatNumber(value: number): string { return new Intl.NumberFormat(this.locale()).format(value); }
  formatPercent(value: number): string { return new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 0 }).format(value / 100); }
  formatCurrency(value: number): string { return new Intl.NumberFormat(this.locale(), { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 }).format(value); }
}
