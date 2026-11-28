import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RoleRecord, SaveRoleRequest } from '../models/role.model';

@Injectable({ providedIn: 'root' })
export class RoleApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/roles';

  getRoles(): Observable<RoleRecord[]> { return this.http.get<RoleRecord[]>(this.baseUrl); }
  createRole(request: SaveRoleRequest): Observable<RoleRecord> { return this.http.post<RoleRecord>(this.baseUrl, request); }
  updateRole(id: number, request: SaveRoleRequest): Observable<RoleRecord> { return this.http.put<RoleRecord>(`${this.baseUrl}/${id}`, request); }
}
