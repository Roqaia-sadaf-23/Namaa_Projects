import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProcurementApi } from '../../../../core/services/procurement-api';
import { ProcurementWorkspace } from './procurement-workspace';

describe('ProcurementWorkspace', () => {
  const api = { getSuppliers: vi.fn(), getPurchaseInvoices: vi.fn(), getBranches: vi.fn(), createSupplier: vi.fn() };
  beforeEach(async () => {
    vi.resetAllMocks(); api.getSuppliers.mockReturnValue(of([])); api.getPurchaseInvoices.mockReturnValue(of([])); api.getBranches.mockReturnValue(of([]));
    api.createSupplier.mockReturnValue(of({ id: 1, supplierCode: 'S-1', name: 'Supplier One', phoneNumber: null, email: null, address: null, city: null, taxNumber: null, commercialRegister: null, notes: null, isActive: true, createdAt: '', updatedAt: null, rowVersion: 'AQID' }));
    await TestBed.configureTestingModule({ imports: [ProcurementWorkspace], providers: [provideZonelessChangeDetection(), { provide: ProcurementApi, useValue: api }] }).compileComponents();
  });
  it('loads suppliers, purchase invoices, and branches from the API', () => {
    const fixture = TestBed.createComponent(ProcurementWorkspace); fixture.detectChanges();
    expect(api.getSuppliers).toHaveBeenCalledOnce(); expect(api.getPurchaseInvoices).toHaveBeenCalledOnce(); expect(api.getBranches).toHaveBeenCalledOnce();
  });
  it('sends the verified supplier creation request', () => {
    const fixture = TestBed.createComponent(ProcurementWorkspace); fixture.detectChanges(); const page = fixture.componentInstance;
    page.openCreate(); page.form.controls.supplierCode.setValue('S-1'); page.form.controls.supplierName.setValue('Supplier One'); page.save();
    expect(api.createSupplier).toHaveBeenCalledWith({ supplierCode: 'S-1', name: 'Supplier One' });
  });
});
