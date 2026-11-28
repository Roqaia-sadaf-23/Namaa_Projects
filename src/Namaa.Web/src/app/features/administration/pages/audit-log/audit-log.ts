import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuditLogApi } from '../../../../core/services/audit-log-api';
import { AuditLogRecord } from '../../../../core/models/audit-log.model';
import { LanguageService } from '../../../../core/i18n/language.service';

@Component({ selector: 'app-audit-log', standalone: true, imports: [ReactiveFormsModule], templateUrl: './audit-log.html', styleUrl: './audit-log.scss', changeDetection: ChangeDetectionStrategy.OnPush })
export class AuditLog {
  protected readonly language = inject(LanguageService); private readonly api = inject(AuditLogApi); private readonly fb = inject(FormBuilder); private readonly destroyRef = inject(DestroyRef);
  readonly rows = signal<AuditLogRecord[]>([]); readonly loading = signal(true); readonly failed = signal(false); readonly forbidden = signal(false);
  readonly filter = this.fb.nonNullable.group({ userId: [0], entityType: [''], from: [''], to: [''] });
  constructor() { this.load(); }
  load(): void { this.loading.set(true); this.failed.set(false); this.forbidden.set(false); const f = this.filter.getRawValue(); this.api.getAuditLogs({ userId: f.userId > 0 ? f.userId : undefined, entityType: f.entityType.trim() || undefined, from: f.from || undefined, to: f.to || undefined }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (rows) => { this.rows.set(rows); this.loading.set(false); }, error: (e: HttpErrorResponse) => { this.failed.set(true); this.forbidden.set(e.status === 403); this.loading.set(false); } }); }
  reset(): void { this.filter.reset({ userId: 0, entityType: '', from: '', to: '' }); this.load(); }
  date(value: string): string { return new Intl.DateTimeFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
}
