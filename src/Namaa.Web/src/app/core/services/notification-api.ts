import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { NotificationRecord } from '../models/notification.model';

@Injectable({ providedIn: 'root' })
export class NotificationApi {
  private readonly http = inject(HttpClient);
  getUnread(): Observable<NotificationRecord[]> {
    return this.http.get<NotificationRecord[]>('/api/notifications?isRead=false');
  }
}
