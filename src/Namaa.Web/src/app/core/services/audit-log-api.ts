import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuditLogRecord } from '../models/audit-log.model';
export interface AuditLogFilter { userId?: number; entityType?: string; from?: string; to?: string; }
@Injectable({ providedIn: 'root' })
export class AuditLogApi {
  private readonly http = inject(HttpClient);
  getAuditLogs(filter: AuditLogFilter): Observable<AuditLogRecord[]> { return this.http.get<AuditLogRecord[]>('/api/audit-logs', { params: { ...(filter.userId ? { userId: filter.userId } : {}), ...(filter.entityType ? { entityType: filter.entityType } : {}), ...(filter.from ? { from: filter.from } : {}), ...(filter.to ? { to: filter.to } : {}) } }); }
}
