import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { SalesApi } from '../../../../core/services/sales-api';
import { SalesWorkspace } from './sales-workspace';

describe('SalesWorkspace', () => {
  const api = { getQuotations: vi.fn(), getServices: vi.fn(), createQuotation: vi.fn() };
  beforeEach(async () => {
    vi.resetAllMocks(); api.getQuotations.mockReturnValue(of([])); api.getServices.mockReturnValue(of([]));
    api.createQuotation.mockReturnValue(of({ id: 1, customerId: 5, quotationNumber: 'Q-1', title: 'Design', status: 0, issueDate: '2026-11-28', validUntil: null, subTotal: 0, discountAmount: 0, taxAmount: 0, totalAmount: 0, notes: null, terms: null, createdByUserId: 1, createdAt: '', updatedAt: null, rowVersion: 'AQID', items: [], paymentTerms: [] }));
    await TestBed.configureTestingModule({ imports: [SalesWorkspace], providers: [provideZonelessChangeDetection(), { provide: SalesApi, useValue: api }] }).compileComponents();
  });
  it('loads quotations and services from the API', () => { const fixture = TestBed.createComponent(SalesWorkspace); fixture.detectChanges(); expect(api.getQuotations).toHaveBeenCalledOnce(); expect(api.getServices).toHaveBeenCalledOnce(); });
  it('sends the verified create quotation contract', () => { const fixture = TestBed.createComponent(SalesWorkspace); fixture.detectChanges(); const page = fixture.componentInstance; page.openCreate(); page.form.controls.customerId.setValue(5); page.form.controls.quotationNumber.setValue('Q-1'); page.form.controls.title.setValue('Design'); page.save(); expect(api.createQuotation).toHaveBeenCalledWith({ customerId: 5, quotationNumber: 'Q-1', title: 'Design', issueDate: expect.any(String), validUntil: null, notes: null, terms: null }); });
});
