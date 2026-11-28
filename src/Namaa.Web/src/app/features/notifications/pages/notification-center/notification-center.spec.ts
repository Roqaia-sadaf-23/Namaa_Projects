import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { NotificationApi } from '../../../../core/services/notification-api';
import { NotificationCenter } from './notification-center';

describe('NotificationCenter', () => {
  const getNotifications = vi.fn(); const markRead = vi.fn();
  beforeEach(async () => { vi.resetAllMocks(); getNotifications.mockReturnValue(of([])); markRead.mockReturnValue(of({ id: 8, userId: 1, title: 'Task', message: 'Updated', entityType: 'ProjectTask', entityId: 4, isRead: true, createdAt: '', readAt: '' })); await TestBed.configureTestingModule({ imports: [NotificationCenter], providers: [provideZonelessChangeDetection(), { provide: NotificationApi, useValue: { getNotifications, markRead } }] }).compileComponents(); });
  it('loads only the authenticated user notification collection', () => { const fixture = TestBed.createComponent(NotificationCenter); fixture.detectChanges(); expect(getNotifications).toHaveBeenCalledOnce(); });
  it('marks notification read status through the backend contract', () => { const fixture = TestBed.createComponent(NotificationCenter); fixture.detectChanges(); const page = fixture.componentInstance; page.toggle({ id: 8, userId: 1, title: 'Task', message: 'Updated', entityType: 'ProjectTask', entityId: 4, isRead: false, createdAt: '', readAt: null }); expect(markRead).toHaveBeenCalledWith(8, true); });
});
