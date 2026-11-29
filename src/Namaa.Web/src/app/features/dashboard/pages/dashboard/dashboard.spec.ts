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
  const getUsers = vi.fn();
  const getCustomers = vi.fn();
  const getInvoices = vi.fn();
  const getExpenses = vi.fn();
  const getPayments = vi.fn();
  const getPurchaseInvoices = vi.fn();

  beforeEach(async () => {
    getProjects.mockReset().mockReturnValue(of(PROJECTS));
    getUnread.mockReset().mockReturnValue(of([]));
    getUsers.mockReset().mockReturnValue(of([]));
    getCustomers.mockReset().mockReturnValue(of([]));
    getInvoices.mockReset().mockReturnValue(of([]));
    getExpenses.mockReset().mockReturnValue(of([]));
    getPayments.mockReset().mockReturnValue(of([]));
    getPurchaseInvoices.mockReset().mockReturnValue(of([]));
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [provideZonelessChangeDetection(), provideRouter([]), { provide: ProjectApi, useValue: { getProjects } }, { provide: NotificationApi, useValue: { getUnread } }, { provide: BusinessOverviewApi, useValue: { getUsers, getCustomers, getInvoices, getExpenses, getPayments, getPurchaseInvoices } }, { provide: AuthService, useValue: { hasAnyRole: () => true } }],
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

  it('retries every dashboard request after the API recovers', () => {
    const offline = () => throwError(() => new Error('offline'));
    getProjects.mockReturnValueOnce(offline()).mockReturnValue(of([]));
    getUnread.mockReturnValueOnce(offline()).mockReturnValue(of([]));
    getUsers.mockReturnValueOnce(offline()).mockReturnValue(of([{}]));
    getCustomers.mockReturnValueOnce(offline()).mockReturnValue(of([]));
    getInvoices.mockReturnValueOnce(offline()).mockReturnValue(of([]));
    getExpenses.mockReturnValueOnce(offline()).mockReturnValue(of([]));
    getPayments.mockReturnValueOnce(offline()).mockReturnValue(of([]));
    getPurchaseInvoices.mockReturnValueOnce(offline()).mockReturnValue(of([]));

    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    const retry = fixture.nativeElement.querySelector('[role="alert"] button') as HTMLButtonElement;
    retry.click();
    fixture.detectChanges();

    expect(getProjects).toHaveBeenCalledTimes(2);
    expect(getUnread).toHaveBeenCalledTimes(2);
    expect(getUsers).toHaveBeenCalledTimes(2);
    expect(getCustomers).toHaveBeenCalledTimes(2);
    expect(getInvoices).toHaveBeenCalledTimes(2);
    expect(getExpenses).toHaveBeenCalledTimes(2);
    expect(getPayments).toHaveBeenCalledTimes(2);
    expect(getPurchaseInvoices).toHaveBeenCalledTimes(2);
    expect(fixture.componentInstance.employeeCount()).toBe(1);
    expect(fixture.componentInstance.notificationsFailed()).toBe(false);
  });
});
