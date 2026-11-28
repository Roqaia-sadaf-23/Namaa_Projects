import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AccountRecord, AddInvoiceItemRequest, AddJournalEntryLineRequest, CostCenterRecord, CreateAccountRequest, CreateCostCenterRequest, CreateExpenseRequest, CreateInvoiceRequest, CreateJournalEntryRequest, CreatePaymentRequest, CreatePaymentVoucherRequest, ExpenseRecord, InvoiceRecord, JournalEntryRecord, PaymentRecord, PaymentVoucherRecord, UpdateAccountRequest, UpdateCostCenterRequest, UpdateExpenseRequest, UpdateInvoiceRequest, UpdatePaymentRequest } from '../models/finance.model';

@Injectable({ providedIn: 'root' })
export class FinanceApi {
  private readonly http = inject(HttpClient);

  getInvoices(): Observable<InvoiceRecord[]> { return this.http.get<InvoiceRecord[]>('/api/invoices'); }
  createInvoice(request: CreateInvoiceRequest): Observable<InvoiceRecord> { return this.http.post<InvoiceRecord>('/api/invoices', request); }
  updateInvoice(id: number, request: UpdateInvoiceRequest): Observable<InvoiceRecord> { return this.http.put<InvoiceRecord>(`/api/invoices/${id}`, request); }
  addInvoiceItem(id: number, request: AddInvoiceItemRequest): Observable<unknown> { return this.http.post(`/api/invoices/${id}/items`, request); }
  issueInvoice(id: number, rowVersion: string): Observable<InvoiceRecord> { return this.http.post<InvoiceRecord>(`/api/invoices/${id}/issue`, { rowVersion }); }
  cancelInvoice(id: number, rowVersion: string): Observable<InvoiceRecord> { return this.http.post<InvoiceRecord>(`/api/invoices/${id}/cancel`, { rowVersion }); }

  getExpenses(): Observable<ExpenseRecord[]> { return this.http.get<ExpenseRecord[]>('/api/expenses'); }
  createExpense(request: CreateExpenseRequest): Observable<ExpenseRecord> { return this.http.post<ExpenseRecord>('/api/expenses', request); }
  updateExpense(id: number, request: UpdateExpenseRequest): Observable<ExpenseRecord> { return this.http.put<ExpenseRecord>(`/api/expenses/${id}`, request); }

  getPayments(): Observable<PaymentRecord[]> { return this.http.get<PaymentRecord[]>('/api/payments'); }
  createPayment(request: CreatePaymentRequest): Observable<PaymentRecord> { return this.http.post<PaymentRecord>('/api/payments', request); }
  updatePayment(id: number, request: UpdatePaymentRequest): Observable<PaymentRecord> { return this.http.put<PaymentRecord>(`/api/payments/${id}`, request); }
  postPayment(id: number, rowVersion: string, at: string): Observable<PaymentRecord> { return this.http.post<PaymentRecord>(`/api/payments/${id}/post`, { rowVersion, at }); }
  cancelPayment(id: number, rowVersion: string): Observable<PaymentRecord> { return this.http.post<PaymentRecord>(`/api/payments/${id}/cancel`, { rowVersion }); }

  getAccounts(): Observable<AccountRecord[]> { return this.http.get<AccountRecord[]>('/api/accounts'); }
  createAccount(request: CreateAccountRequest): Observable<AccountRecord> { return this.http.post<AccountRecord>('/api/accounts', request); }
  updateAccount(id: number, request: UpdateAccountRequest): Observable<AccountRecord> { return this.http.put<AccountRecord>(`/api/accounts/${id}`, request); }
  getJournalEntries(): Observable<JournalEntryRecord[]> { return this.http.get<JournalEntryRecord[]>('/api/journal-entries'); }
  createJournalEntry(request: CreateJournalEntryRequest): Observable<JournalEntryRecord> { return this.http.post<JournalEntryRecord>('/api/journal-entries', request); }
  addJournalEntryLine(id: number, request: AddJournalEntryLineRequest): Observable<unknown> { return this.http.post(`/api/journal-entries/${id}/lines`, request); }
  postJournalEntry(id: number, rowVersion: string, postedAt: string): Observable<JournalEntryRecord> { return this.http.post<JournalEntryRecord>(`/api/journal-entries/${id}/post`, { rowVersion, postedAt }); }
  getPaymentVouchers(): Observable<PaymentVoucherRecord[]> { return this.http.get<PaymentVoucherRecord[]>('/api/payment-vouchers'); }
  createPaymentVoucher(request: CreatePaymentVoucherRequest): Observable<PaymentVoucherRecord> { return this.http.post<PaymentVoucherRecord>('/api/payment-vouchers', request); }
  addVoucherAllocation(id: number, purchaseInvoiceId: number, allocatedAmount: number, rowVersion: string): Observable<unknown> { return this.http.post(`/api/payment-vouchers/${id}/allocations`, { purchaseInvoiceId, allocatedAmount, rowVersion }); }
  postVoucher(id: number, rowVersion: string, at: string): Observable<PaymentVoucherRecord> { return this.http.post<PaymentVoucherRecord>(`/api/payment-vouchers/${id}/post`, { rowVersion, at }); }
  cancelVoucher(id: number, rowVersion: string): Observable<PaymentVoucherRecord> { return this.http.post<PaymentVoucherRecord>(`/api/payment-vouchers/${id}/cancel`, { rowVersion }); }
  getCostCenters(): Observable<CostCenterRecord[]> { return this.http.get<CostCenterRecord[]>('/api/cost-centers'); }
  createCostCenter(request: CreateCostCenterRequest): Observable<CostCenterRecord> { return this.http.post<CostCenterRecord>('/api/cost-centers', request); }
  updateCostCenter(id: number, request: UpdateCostCenterRequest): Observable<CostCenterRecord> { return this.http.put<CostCenterRecord>(`/api/cost-centers/${id}`, request); }
}
