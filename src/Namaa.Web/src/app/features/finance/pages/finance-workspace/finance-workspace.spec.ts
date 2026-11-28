import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { FinanceApi } from '../../../../core/services/finance-api';
import { FinanceWorkspace } from './finance-workspace';

describe('FinanceWorkspace', () => {
  const api = {
    getInvoices: vi.fn(), getExpenses: vi.fn(), getPayments: vi.fn(), getAccounts: vi.fn(), getJournalEntries: vi.fn(), getPaymentVouchers: vi.fn(), getCostCenters: vi.fn(),
    createAccount: vi.fn(), updateAccount: vi.fn(), createJournalEntry: vi.fn(),
  };
  beforeEach(async () => {
    vi.resetAllMocks();
    api.getInvoices.mockReturnValue(of([])); api.getExpenses.mockReturnValue(of([])); api.getPayments.mockReturnValue(of([])); api.getAccounts.mockReturnValue(of([])); api.getJournalEntries.mockReturnValue(of([])); api.getPaymentVouchers.mockReturnValue(of([])); api.getCostCenters.mockReturnValue(of([]));
    await TestBed.configureTestingModule({ imports: [FinanceWorkspace], providers: [provideZonelessChangeDetection(), { provide: FinanceApi, useValue: api }] }).compileComponents();
  });

  it('loads all verified finance records', () => {
    const fixture = TestBed.createComponent(FinanceWorkspace); fixture.detectChanges();
    expect(api.getInvoices).toHaveBeenCalledOnce(); expect(api.getAccounts).toHaveBeenCalledOnce(); expect(api.getJournalEntries).toHaveBeenCalledOnce();
  });

  it('creates a journal entry with the backend contract', () => {
    api.createJournalEntry.mockReturnValue(of({ id: 21, entryNumber: 'JE-21', entryDate: '2026-11-28', description: null, status: 'Draft', sourceType: null, sourceId: null, createdByUserId: 1, createdAt: '', updatedAt: null, postedByUserId: null, postedAt: null, rowVersion: 'AQID', lines: [] }));
    const fixture = TestBed.createComponent(FinanceWorkspace); fixture.detectChanges(); const page = fixture.componentInstance;
    page.selectTab('journalEntries'); page.openCreate(); page.form.controls.entryNumber.setValue('JE-21'); page.form.controls.entryDate.setValue('2026-11-28'); page.save();
    expect(api.createJournalEntry).toHaveBeenCalledWith({ entryNumber: 'JE-21', entryDate: '2026-11-28', description: null, sourceType: null, sourceId: null });
  });
});
