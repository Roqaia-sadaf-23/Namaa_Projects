import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ProjectApi } from '../../../../core/services/project-api';
import { Project, ProjectStatus } from '../../../../core/models/project.model';
import { LanguageService } from '../../../../core/i18n/language.service';
import { TranslationKey } from '../../../../core/i18n/translations';

const PROJECT_STATUS_TRANSLATION_KEYS: Record<ProjectStatus, TranslationKey> = {
  0: 'project.status.planned',
  1: 'project.status.inProgress',
  2: 'project.status.onHold',
  3: 'project.status.completed',
  4: 'project.status.cancelled',
};

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.html',
  styleUrl: './project-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectList {
  private readonly api = inject(ProjectApi);
  protected readonly language = inject(LanguageService);

  readonly projects = signal<Project[]>([]);
  readonly searchTerm = signal('');
  readonly loading = signal(true);
  readonly error = signal<TranslationKey | null>(null);

  readonly filteredProjects = computed(() => {
    const keyword = this.searchTerm().trim().toLocaleLowerCase();

    return this.projects().filter(
      (p) =>
        p.name.toLocaleLowerCase().includes(keyword) ||
        p.projectCode.toLocaleLowerCase().includes(keyword),
    );
  });

  private readonly locale = computed(() => (this.language.language() === 'ar' ? 'ar-SA' : 'en-US'));

  private readonly integerFormatter = computed(
    () => new Intl.NumberFormat(this.locale(), { maximumFractionDigits: 0 }),
  );

  private readonly percentageFormatter = computed(
    () => new Intl.NumberFormat(this.locale(), { style: 'percent', maximumFractionDigits: 2 }),
  );

  private readonly currencyFormatter = computed(
    () =>
      new Intl.NumberFormat(this.locale(), {
        style: 'currency',
        currency: 'SAR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
  );

  constructor() {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.getProjects().subscribe({
      next: (projectsx) => {
        this.projects.set(projectsx);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('projects.loadError');
        this.loading.set(false);
      },
    });
  }

  updateSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
  }

  protected statusLabel(status: ProjectStatus): string {
    const key = PROJECT_STATUS_TRANSLATION_KEYS[status];
    return this.language.translate(key ?? 'project.status.unknown');
  }

  protected formatInteger(value: number): string {
    return this.integerFormatter().format(value);
  }

  protected formatPercentage(value: number): string {
    return this.percentageFormatter().format(value / 100);
  }

  protected formatCurrency(value: number): string {
    return this.currencyFormatter().format(value);
  }
}
