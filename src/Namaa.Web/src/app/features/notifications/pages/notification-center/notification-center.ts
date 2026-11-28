import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotificationRecord } from '../../../../core/models/notification.model';
import { NotificationApi } from '../../../../core/services/notification-api';
import { LanguageService } from '../../../../core/i18n/language.service';

@Component({ selector: 'app-notification-center', standalone: true, templateUrl: './notification-center.html', styleUrl: './notification-center.scss', changeDetection: ChangeDetectionStrategy.OnPush })
export class NotificationCenter {
  protected readonly language = inject(LanguageService); private readonly api = inject(NotificationApi); private readonly destroyRef = inject(DestroyRef);
  readonly rows = signal<NotificationRecord[]>([]); readonly loading = signal(true); readonly failed = signal(false); readonly forbidden = signal(false); readonly savingIds = signal<ReadonlySet<number>>(new Set());
  constructor() { this.load(); }
  load(): void { this.loading.set(true); this.failed.set(false); this.forbidden.set(false); this.api.getNotifications().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.rows.set(rows); this.loading.set(false); }, error: (e: HttpErrorResponse) => { this.failed.set(true); this.forbidden.set(e.status === 403); this.loading.set(false); } }); }
  toggle(row: NotificationRecord): void { if (this.savingIds().has(row.id)) return; this.savingIds.update((ids) => new Set(ids).add(row.id)); this.api.markRead(row.id, !row.isRead).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (updated) => { this.rows.update((rows) => rows.map((item) => item.id === updated.id ? updated : item)); this.savingIds.update((ids) => { const next = new Set(ids); next.delete(row.id); return next; }); }, error: () => this.savingIds.update((ids) => { const next = new Set(ids); next.delete(row.id); return next; }) }); }
  date(value: string): string { return new Intl.DateTimeFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
}
