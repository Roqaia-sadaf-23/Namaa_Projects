import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Project } from '../../../../core/models/project.model';
import { NotificationApi } from '../../../../core/services/notification-api';
import { ProjectApi } from '../../../../core/services/project-api';
import { AuthService } from '../../../../core/auth/auth.service';
import { BusinessOverviewApi } from '../../../../core/services/business-overview-api';
import { Dashboard } from './dashboard';

const PROJECTS: Project[] = [
  { id: 1, customerId: 10, sourceQuotationId: null, projectManagerId: null, projectCode: 'N-01', name: 'Active', description: null, location: null, startDate: null, endDate: '2000-01-01T00:00:00Z', actualCompletionDate: null, status: 1, progressPercentage: 50, budgetAmount: 1000, createdByUserId: 1, createdAt: '2026-01-01T00:00:00Z', updatedAt: null, rowVersion: 'AQID' },
  { id: 2, customerId: 11, sourceQuotationId: null, projectManagerId: null, projectCode: 'N-02', name: 'Done', description: null, location: null, startDate: null, endDate: null, actualCompletionDate: null, status: 3, progressPercentage: 100, budgetAmount: 2000, createdByUserId: 1, createdAt: '2026-02-01T00:00:00Z', updatedAt: null, rowVersion: 'BAUG' },
];

describe('Dashboard', () => {
  const getProjects = vi.fn();
  const getUnread = vi.fn();

  beforeEach(async () => {
    getProjects.mockReset().mockReturnValue(of(PROJECTS));
    getUnread.mockReset().mockReturnValue(of([]));
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideZonelessChangeDetection(), provideRouter([]), { provide: ProjectApi, useValue: { getProjects } }, { provide: NotificationApi, useValue: { getUnread } }, { provide: BusinessOverviewApi, useValue: { getUsers: () => of([]), getCustomers: () => of([]), getInvoices: () => of([]), getExpenses: () => of([]), getPayments: () => of([]), getPurchaseInvoices: () => of([]) } }, { provide: AuthService, useValue: { hasAnyRole: () => true } }],
    }).compileComponents();
  });

  it('derives portfolio metrics from the API response', () => {
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const dashboard = fixture.componentInstance;
    expect(getProjects).toHaveBeenCalledOnce();
    expect(dashboard.total()).toBe(2);
    expect(dashboard.active()).toBe(1);
    expect(dashboard.completed()).toBe(1);
    expect(dashboard.totalBudget()).toBe(3000);
    expect(dashboard.averageProgress()).toBe(75);
    expect(dashboard.recentProjects()[0].id).toBe(2);
  });

  it('shows an honest failure state when the project API is unavailable', () => {
    getProjects.mockReturnValueOnce(throwError(() => new Error('offline')));
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    expect(fixture.componentInstance.failed()).toBe(true);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
  });
});
