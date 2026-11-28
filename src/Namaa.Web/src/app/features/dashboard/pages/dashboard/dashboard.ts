import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../../core/i18n/language.service';

interface Project {
  id: number;
  name: string;
  client: string;
  status: 'Active' | 'Planning' | 'Completed';
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  protected readonly language = inject(LanguageService);

  readonly projects = signal<Project[]>([
    {
      id: 1,
      name: 'تطوير موقع إلكتروني',
      client: 'شركة الأفق',
      status: 'Active',
    },
    {
      id: 2,
      name: 'تطبيق إدارة المهام',
      client: 'مؤسسة البناء',
      status: 'Planning',
    },
    {
      id: 3,
      name: 'نظام إدارة المخزون',
      client: 'شركة التقنية',
      status: 'Completed',
    },
  ]);

  readonly totalProjects = computed(() => this.projects().length);

  readonly activeProjects = computed(
    () => this.projects().filter((project) => project.status === 'Active').length,
  );

  readonly completedProjects = computed(
    () => this.projects().filter((project) => project.status === 'Completed').length,
  );

  private readonly numberFormatter = computed(
    () => new Intl.NumberFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US'),
  );

  protected formatNumber(value: number): string {
    return this.numberFormatter().format(value);
  }
}
