import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { provideRouter } from '@angular/router';
import { CustomerRecord } from '../../../../core/models/customer.model';
import { CustomerApi } from '../../../../core/services/customer-api';
import { CustomerDirectory } from './customer-directory';

const CUSTOMER: CustomerRecord = {
  id: 12, customerCode: 'C-12', name: 'Northwind', customerType: 'Company', email: 'ops@northwind.test', phoneNumber: null,
  address: null, city: 'Riyadh', taxNumber: null, commercialRegister: null, source: null, notes: null, isActive: true,
  createdAt: '2026-03-01T00:00:00Z', updatedAt: null, rowVersion: 'AQID',
};

describe('CustomerDirectory', () => {
  const getCustomers = vi.fn();
  const createCustomer = vi.fn();
  const getContacts = vi.fn();
  const addContact = vi.fn();

  beforeEach(async () => {
    getCustomers.mockReset().mockReturnValue(of([CUSTOMER]));
    createCustomer.mockReset().mockImplementation((request) => of({ ...CUSTOMER, ...request, id: 13 }));
    getContacts.mockReset().mockReturnValue(of([]));
    addContact.mockReset().mockReturnValue(of({ id: 1, customerId: CUSTOMER.id, fullName: 'Layla Ali', jobTitle: null, email: 'layla@example.test', phoneNumber: null, isPrimary: true, createdAt: '2026-04-01T00:00:00Z' }));
    await TestBed.configureTestingModule({
      imports: [CustomerDirectory],
      providers: [provideZonelessChangeDetection(), provideRouter([]), { provide: CustomerApi, useValue: { getCustomers, createCustomer, getContacts, addContact } }],
    }).compileComponents();
  });

  it('loads real customer rows and filters by code/name/contact fields', () => {
    const fixture = TestBed.createComponent(CustomerDirectory);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    expect(getCustomers).toHaveBeenCalledOnce();
    expect(page.filteredCustomers()).toEqual([CUSTOMER]);
    page.setSearch('north');
    expect(page.filteredCustomers()).toEqual([CUSTOMER]);
    page.setSearch('unknown');
    expect(page.filteredCustomers()).toEqual([]);
  });

  it('sends only the verified create customer contract', () => {
    const fixture = TestBed.createComponent(CustomerDirectory);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    page.openCreate();
    page.form.controls.customerCode.setValue('C-13');
    page.form.controls.name.setValue('Southwind');
    page.form.controls.customerType.setValue('Company');
    page.saveCustomer();
    expect(createCustomer).toHaveBeenCalledWith({ customerCode: 'C-13', name: 'Southwind', customerType: 'Company' });
  });
});
