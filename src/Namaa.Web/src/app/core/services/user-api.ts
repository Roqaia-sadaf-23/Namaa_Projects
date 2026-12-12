import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UpdateUserRequest, UserRecord } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/users';

  getUsers(): Observable<UserRecord[]> {
    return this.http.get<UserRecord[]>(this.baseUrl);
  }
  getUser(id: number): Observable<UserRecord> {
    return this.http.get<UserRecord>(`${this.baseUrl}/${id}`);
  }

  updateUser(id: number, request: UpdateUserRequest): Observable<UserRecord> {
    return this.http.put<UserRecord>(`${this.baseUrl}/${id}`, request);
  }

  approveRegistration(id: number): Observable<UserRecord> {
    return this.http.post<UserRecord>(`${this.baseUrl}/${id}/approve-registration`, null);
  }
}
