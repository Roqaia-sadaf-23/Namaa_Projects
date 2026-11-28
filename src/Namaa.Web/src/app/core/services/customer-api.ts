import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateCustomerRequest, CustomerContactRecord, CustomerRecord, SaveCustomerContactRequest, UpdateCustomerRequest } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/customers';

  getCustomers(): Observable<CustomerRecord[]> { return this.http.get<CustomerRecord[]>(this.baseUrl); }
  getCustomer(id: number): Observable<CustomerRecord> { return this.http.get<CustomerRecord>(`${this.baseUrl}/${id}`); }
  createCustomer(request: CreateCustomerRequest): Observable<CustomerRecord> { return this.http.post<CustomerRecord>(this.baseUrl, request); }
  updateCustomer(id: number, request: UpdateCustomerRequest): Observable<CustomerRecord> { return this.http.put<CustomerRecord>(`${this.baseUrl}/${id}`, request); }
  getContacts(customerId: number): Observable<CustomerContactRecord[]> { return this.http.get<CustomerContactRecord[]>(`${this.baseUrl}/${customerId}/contacts`); }
  addContact(customerId: number, request: SaveCustomerContactRequest): Observable<CustomerContactRecord> { return this.http.post<CustomerContactRecord>(`${this.baseUrl}/${customerId}/contacts`, request); }
  updateContact(customerId: number, contactId: number, request: SaveCustomerContactRequest): Observable<CustomerContactRecord> { return this.http.put<CustomerContactRecord>(`${this.baseUrl}/${customerId}/contacts/${contactId}`, request); }
}
