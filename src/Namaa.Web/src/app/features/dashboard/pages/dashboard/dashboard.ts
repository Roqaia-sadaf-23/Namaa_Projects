import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../../core/i18n/language.service';
import { Project, ProjectStatus } from '../../../../core/models/project.model';
import { ProjectApi } from '../../../../core/services/project-api';
import { NotificationApi } from '../../../../core/services/notification-api';
import { NotificationRecord } from '../../../../core/models/notification.model';
import { TranslationKey } from '../../../../core/i18n/translations';
import { AuthService, NAMAA_ROLES } from '../../../../core/auth/auth.service';
import { BusinessOverviewApi } from '../../../../core/services/business-overview-api';

const STATUS_KEYS: Record<ProjectStatus, TranslationKey> = {
  0: 'project.status.0',
  1: 'project.status.1',
  2: 'project.status.2',
  3: 'project.status.3',
  4: 'project.status.4',
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',

  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  protected readonly language = inject(LanguageService);
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ProjectApi);
  private readonly notificationApi = inject(NotificationApi);
  private readonly overviewApi = inject(BusinessOverviewApi);
  private readonly destroyRef = inject(DestroyRef);
  readonly projects = signal<Project[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);
  readonly forbidden = signal(false);
  readonly notifications = signal<NotificationRecord[]>([]);
  readonly notificationsLoading = signal(true);
  readonly notificationsFailed = signal(false);
  readonly notificationsForbidden = signal(false);
  readonly employeeCount = signal<number | null>(null);
  readonly customerCount = signal<number | null>(null);
  readonly invoiceValue = signal<number | null>(null);
  readonly expensesValue = signal<number | null>(null);
  readonly receivedPayments = signal<number | null>(null);
  readonly procurementValue = signal<number | null>(null);
  readonly canViewProjects = computed(() =>
    this.auth.hasAnyRole([NAMAA_ROLES.Administrator, NAMAA_ROLES.ProjectManager]),
  );
  readonly canViewHr = computed(() =>
    this.auth.hasAnyRole([NAMAA_ROLES.Administrator, NAMAA_ROLES.HR]),
  );
  readonly canViewEmployees = computed(() =>
    this.auth.hasAnyRole([NAMAA_ROLES.Administrator, NAMAA_ROLES.HR]),
  );
  readonly canViewCrm = computed(() =>
    this.auth.hasAnyRole([NAMAA_ROLES.Administrator, NAMAA_ROLES.Sales]),
  );
  readonly canViewFinance = computed(() =>
    this.auth.hasAnyRole([NAMAA_ROLES.Administrator, NAMAA_ROLES.Accountant]),
  );
  readonly canViewProcurement = computed(() =>
    this.auth.hasAnyRole([NAMAA_ROLES.Administrator, NAMAA_ROLES.Procurement]),
  );
  readonly total = computed(() => this.projects().length);
  readonly active = computed(
    () => this.projects().filter((project) => project.status === 1).length,
  );
  readonly completed = computed(
    () => this.projects().filter((project) => project.status === 3).length,
  );
  readonly delayed = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.projects().filter(
      (project) =>
        project.endDate &&
        project.status !== 3 &&
        project.status !== 4 &&
        new Date(project.endDate) < today,
    ).length;
  });
  readonly totalBudget = computed(() =>
    this.projects().reduce((sum, project) => sum + project.budgetAmount, 0),
  );
  readonly averageProgress = computed(() =>
    this.total()
      ? this.projects().reduce((sum, project) => sum + project.progressPercentage, 0) / this.total()
      : 0,
  );
  readonly recentProjects = computed(() =>
    [...this.projects()]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 5),
  );
  readonly statusDistribution = computed(() =>
    ([0, 1, 2, 3, 4] as const).map((status) => {
      const count = this.projects().filter((project) => project.status === status).length;
      return {
        status,
        count,
        percent: this.total() ? Math.round((count / this.total()) * 100) : 0,
      };
    }),
  );
  private readonly locale = computed(() => (this.language.language() === 'ar' ? 'ar-SA' : 'en-US'));

  constructor() {
    this.load();
    this.loadNotifications();
    this.loadBusinessOverview();
  }
  refresh(): void {
    this.load();
    this.loadNotifications();
    this.loadBusinessOverview();
  }
  load(): void {
    this.loading.set(true);
    this.failed.set(false);
    this.forbidden.set(false);
    if (!this.canViewProjects()) {
      this.projects.set([]);
      this.loading.set(false);
      return;
    }
    this.api
      .getProjects()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (projects) => {
          this.projects.set(projects);
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.forbidden.set(error.status === 403);
          this.failed.set(true);
          this.loading.set(false);
        },
      });
  }
  loadNotifications(): void {
    this.notificationsLoading.set(true);
    this.notificationsFailed.set(false);
    this.notificationsForbidden.set(false);
    this.notificationApi
      .getUnread()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (notifications) => {
          this.notifications.set(notifications);
          this.notificationsLoading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.notificationsForbidden.set(error.status === 403);
          this.notificationsFailed.set(true);
          this.notificationsLoading.set(false);
        },
      });
  }
  private loadBusinessOverview(): void {
    const has = (roles: readonly string[]) => this.auth.hasAnyRole(roles);
    if (has([NAMAA_ROLES.Administrator, NAMAA_ROLES.HR])) {
      this.overviewApi
        .getUsers()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (rows) => this.employeeCount.set(rows.length),
          error: () => this.employeeCount.set(null),
        });
    } else this.employeeCount.set(null);
    if (has([NAMAA_ROLES.Administrator, NAMAA_ROLES.Sales])) {
      this.overviewApi
        .getCustomers()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (rows) => this.customerCount.set(rows.length),
          error: () => this.customerCount.set(null),
        });
    } else this.customerCount.set(null);
    if (has([NAMAA_ROLES.Administrator, NAMAA_ROLES.Accountant])) {
      this.overviewApi
        .getInvoices()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (rows) =>
            this.invoiceValue.set(
              rows.filter((row) => row.status !== 4).reduce((sum, row) => sum + row.totalAmount, 0),
            ),
          error: () => this.invoiceValue.set(null),
        });
      this.overviewApi
        .getExpenses()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (rows) => this.expensesValue.set(rows.reduce((sum, row) => sum + row.amount, 0)),
          error: () => this.expensesValue.set(null),
        });
      this.overviewApi
        .getPayments()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (rows) =>
            this.receivedPayments.set(
              rows
                .filter((row) => row.status.toLowerCase() !== 'cancelled')
                .reduce((sum, row) => sum + row.amount, 0),
            ),
          error: () => this.receivedPayments.set(null),
        });
    } else {
      this.invoiceValue.set(null);
      this.expensesValue.set(null);
      this.receivedPayments.set(null);
    }
    if (has([NAMAA_ROLES.Administrator, NAMAA_ROLES.Procurement])) {
      this.overviewApi
        .getPurchaseInvoices()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (rows) =>
            this.procurementValue.set(
              rows
                .filter((row) => row.status.toLowerCase() !== 'cancelled')
                .reduce((sum, row) => sum + row.totalAmount, 0),
            ),
          error: () => this.procurementValue.set(null),
        });
    } else this.procurementValue.set(null);
  }
  t(key: TranslationKey): string {
    return this.language.translate(key);
  }
  statusLabel(status: ProjectStatus): string {
    return this.t(STATUS_KEYS[status] ?? 'project.status.unknown');
  }
  statusClass(status: ProjectStatus): string {
    if (status === 1) return 'status-positive';
    if (status === 2) return 'status-warning';
    if (status === 4) return 'status-danger';
    return 'status-neutral';
  }
  formatNumber(value: number, digits = 0): string {
    return new Intl.NumberFormat(this.locale(), { maximumFractionDigits: digits }).format(value);
  }
  formatPercent(value: number): string {
    return new Intl.NumberFormat(this.locale(), {
      style: 'percent',
      maximumFractionDigits: 0,
    }).format(value / 100);
  }
  formatCurrency(value: number): string {
    return new Intl.NumberFormat(this.locale(), {
      style: 'currency',
      currency: 'SAR',
      maximumFractionDigits: 0,
    }).format(value);
  }
  formatDate(value: string | null): string {
    return value
      ? new Intl.DateTimeFormat(this.locale(), { dateStyle: 'medium' }).format(new Date(value))
      : '—';
  }
}
