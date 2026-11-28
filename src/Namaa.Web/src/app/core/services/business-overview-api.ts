import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CustomerSummary, ExpenseSummary, InvoiceSummary, PaymentSummary, PurchaseInvoiceSummary } from '../models/business-overview.model';
import { UserRecord } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class BusinessOverviewApi {
  private readonly http = inject(HttpClient);

  getUsers(): Observable<UserRecord[]> { return this.http.get<UserRecord[]>('/api/users'); }
  getCustomers(): Observable<CustomerSummary[]> { return this.http.get<CustomerSummary[]>('/api/customers'); }
  getInvoices(): Observable<InvoiceSummary[]> { return this.http.get<InvoiceSummary[]>('/api/invoices'); }
  getExpenses(): Observable<ExpenseSummary[]> { return this.http.get<ExpenseSummary[]>('/api/expenses'); }
  getPayments(): Observable<PaymentSummary[]> { return this.http.get<PaymentSummary[]>('/api/payments'); }
  getPurchaseInvoices(): Observable<PurchaseInvoiceSummary[]> { return this.http.get<PurchaseInvoiceSummary[]>('/api/purchase-invoices'); }
}
