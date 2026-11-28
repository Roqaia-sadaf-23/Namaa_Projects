import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AddQuotationItemRequest, AddQuotationPaymentTermRequest, CreateQuotationRequest, CreateServiceRequest, QuotationRecord, ServiceRecord, UpdateQuotationRequest, UpdateServiceRequest } from '../models/sales.model';
@Injectable({ providedIn: 'root' })
export class SalesApi {
  private readonly http = inject(HttpClient);
  getQuotations(): Observable<QuotationRecord[]> { return this.http.get<QuotationRecord[]>('/api/quotations'); }
  createQuotation(request: CreateQuotationRequest): Observable<QuotationRecord> { return this.http.post<QuotationRecord>('/api/quotations', request); }
  updateQuotation(id: number, request: UpdateQuotationRequest): Observable<QuotationRecord> { return this.http.put<QuotationRecord>(`/api/quotations/${id}`, request); }
  addQuotationItem(id: number, request: AddQuotationItemRequest): Observable<unknown> { return this.http.post(`/api/quotations/${id}/items`, request); }
  addPaymentTerm(id: number, request: AddQuotationPaymentTermRequest): Observable<unknown> { return this.http.post(`/api/quotations/${id}/payment-terms`, request); }
  sendQuotation(id: number, rowVersion: string, at: string): Observable<QuotationRecord> { return this.http.post<QuotationRecord>(`/api/quotations/${id}/send`, { rowVersion, at }); }
  approveQuotation(id: number, rowVersion: string, at: string): Observable<QuotationRecord> { return this.http.post<QuotationRecord>(`/api/quotations/${id}/approve`, { rowVersion, at }); }
  rejectQuotation(id: number, rowVersion: string, at: string): Observable<QuotationRecord> { return this.http.post<QuotationRecord>(`/api/quotations/${id}/reject`, { rowVersion, at }); }
  cancelQuotation(id: number, rowVersion: string): Observable<QuotationRecord> { return this.http.post<QuotationRecord>(`/api/quotations/${id}/cancel`, { rowVersion }); }
  getServices(): Observable<ServiceRecord[]> { return this.http.get<ServiceRecord[]>('/api/services'); }
  createService(request: CreateServiceRequest): Observable<ServiceRecord> { return this.http.post<ServiceRecord>('/api/services', request); }
  updateService(id: number, request: UpdateServiceRequest): Observable<ServiceRecord> { return this.http.put<ServiceRecord>(`/api/services/${id}`, request); }
}
