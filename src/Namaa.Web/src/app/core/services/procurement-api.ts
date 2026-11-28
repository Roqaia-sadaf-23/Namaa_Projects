import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AddPurchaseInvoiceItemRequest, BranchRecord, CreateBranchRequest, CreatePaymentVoucherRequest, CreatePurchaseInvoiceRequest, CreateSupplierRequest, PaymentVoucherRecord, PurchaseInvoiceRecord, SupplierRecord, UpdateBranchRequest, UpdatePurchaseInvoiceRequest, UpdateSupplierRequest } from '../models/procurement.model';

@Injectable({ providedIn: 'root' })
export class ProcurementApi {
  private readonly http = inject(HttpClient);
  getSuppliers(): Observable<SupplierRecord[]> { return this.http.get<SupplierRecord[]>('/api/suppliers'); }
  createSupplier(request: CreateSupplierRequest): Observable<SupplierRecord> { return this.http.post<SupplierRecord>('/api/suppliers', request); }
  updateSupplier(id: number, request: UpdateSupplierRequest): Observable<SupplierRecord> { return this.http.put<SupplierRecord>(`/api/suppliers/${id}`, request); }
  getPurchaseInvoices(): Observable<PurchaseInvoiceRecord[]> { return this.http.get<PurchaseInvoiceRecord[]>('/api/purchase-invoices'); }
  createPurchaseInvoice(request: CreatePurchaseInvoiceRequest): Observable<PurchaseInvoiceRecord> { return this.http.post<PurchaseInvoiceRecord>('/api/purchase-invoices', request); }
  updatePurchaseInvoice(id: number, request: UpdatePurchaseInvoiceRequest): Observable<PurchaseInvoiceRecord> { return this.http.put<PurchaseInvoiceRecord>(`/api/purchase-invoices/${id}`, request); }
  addPurchaseInvoiceItem(id: number, request: AddPurchaseInvoiceItemRequest): Observable<unknown> { return this.http.post(`/api/purchase-invoices/${id}/items`, request); }
  postPurchaseInvoice(id: number, rowVersion: string, at: string): Observable<PurchaseInvoiceRecord> { return this.http.post<PurchaseInvoiceRecord>(`/api/purchase-invoices/${id}/post`, { rowVersion, at }); }
  cancelPurchaseInvoice(id: number, rowVersion: string): Observable<PurchaseInvoiceRecord> { return this.http.post<PurchaseInvoiceRecord>(`/api/purchase-invoices/${id}/cancel`, { rowVersion }); }
  getPaymentVouchers(): Observable<PaymentVoucherRecord[]> { return this.http.get<PaymentVoucherRecord[]>('/api/payment-vouchers'); }
  createPaymentVoucher(request: CreatePaymentVoucherRequest): Observable<PaymentVoucherRecord> { return this.http.post<PaymentVoucherRecord>('/api/payment-vouchers', request); }
  addVoucherAllocation(id: number, purchaseInvoiceId: number, allocatedAmount: number, rowVersion: string): Observable<unknown> { return this.http.post(`/api/payment-vouchers/${id}/allocations`, { purchaseInvoiceId, allocatedAmount, rowVersion }); }
  postVoucher(id: number, rowVersion: string, at: string): Observable<PaymentVoucherRecord> { return this.http.post<PaymentVoucherRecord>(`/api/payment-vouchers/${id}/post`, { rowVersion, at }); }
  cancelVoucher(id: number, rowVersion: string): Observable<PaymentVoucherRecord> { return this.http.post<PaymentVoucherRecord>(`/api/payment-vouchers/${id}/cancel`, { rowVersion }); }
  getBranches(): Observable<BranchRecord[]> { return this.http.get<BranchRecord[]>('/api/branches'); }
  createBranch(request: CreateBranchRequest): Observable<BranchRecord> { return this.http.post<BranchRecord>('/api/branches', request); }
  updateBranch(id: number, request: UpdateBranchRequest): Observable<BranchRecord> { return this.http.put<BranchRecord>(`/api/branches/${id}`, request); }
}
