import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Project } from '../../../../core/models/project.model';
import { ProjectCorrespondenceRecord, ProjectFileRecord, ProjectMemberRecord, ProjectStageRecord, ProjectStatusHistoryRecord, ProjectTaskRecord } from '../../../../core/models/project-workspace.model';
import { LanguageService } from '../../../../core/i18n/language.service';
import { TranslationKey } from '../../../../core/i18n/translations';
import { ProjectApi } from '../../../../core/services/project-api';
import { ProjectWorkspaceApi } from '../../../../core/services/project-workspace-api';

type DetailTab = 'tasks' | 'stages' | 'members' | 'correspondences' | 'files' | 'history';
@Component({ selector: 'app-project-detail', standalone: true, imports: [ReactiveFormsModule, RouterLink], templateUrl: './project-detail.html', styleUrl: './project-detail.scss', changeDetection: ChangeDetectionStrategy.OnPush })
export class ProjectDetail {
  protected readonly language = inject(LanguageService); private readonly route = inject(ActivatedRoute); private readonly projectApi = inject(ProjectApi); private readonly api = inject(ProjectWorkspaceApi); private readonly fb = inject(FormBuilder); private readonly destroyRef = inject(DestroyRef);
  readonly projectId = Number(this.route.snapshot.paramMap.get('id'));
  readonly project = signal<Project | null>(null); readonly tasks = signal<ProjectTaskRecord[]>([]); readonly stages = signal<ProjectStageRecord[]>([]); readonly members = signal<ProjectMemberRecord[]>([]); readonly correspondences = signal<ProjectCorrespondenceRecord[]>([]); readonly files = signal<ProjectFileRecord[]>([]); readonly history = signal<ProjectStatusHistoryRecord[]>([]);
  readonly tab = signal<DetailTab>('tasks'); readonly loading = signal(true); readonly failed = signal(false); readonly forbidden = signal(false); readonly formOpen = signal(false); readonly saving = signal(false); readonly error = signal<TranslationKey | null>(null); readonly selectedFile = signal<File | null>(null); readonly fileDescription = signal('');
  readonly editingTask = signal<ProjectTaskRecord | null>(null); readonly editingStage = signal<ProjectStageRecord | null>(null);
  readonly editingCorrespondence = signal<ProjectCorrespondenceRecord | null>(null);
  readonly form = this.fb.nonNullable.group({ title: ['', [Validators.required, Validators.maxLength(200)]], priority: [1], description: [''], startDate: [''], dueDate: [''], assignedToUserId: [0], stageId: [0], taskType: [''], stageName: ['', Validators.required], stageOrder: [1, [Validators.required, Validators.min(1)]], stageStatus: ['NotStarted', Validators.required], progress: [0, [Validators.min(0), Validators.max(100)]], stageDescription: [''], stageStartDate: [''], stageEndDate: [''], userId: [0, [Validators.required, Validators.min(1)]], projectRole: [''], correspondenceType: ['', Validators.required], subject: ['', Validators.required], correspondenceDate: [this.today()], referenceNumber: [''], notes: [''] });
  readonly taskPriorities = [0, 1, 2, 3] as const;
  constructor() { if (Number.isInteger(this.projectId) && this.projectId > 0) this.load(); else { this.loading.set(false); this.failed.set(true); } }
  load(): void { this.loading.set(true); this.failed.set(false); this.forbidden.set(false); let pending = 7; const done = () => { if (--pending === 0) this.loading.set(false); }; const catchError = (e: HttpErrorResponse) => { this.failed.set(true); this.forbidden.set(this.forbidden() || e.status === 403); done(); };
    this.projectApi.getProject(this.projectId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (r) => { this.project.set(r); done(); }, error: catchError });
    this.api.getTasks(this.projectId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (r) => { this.tasks.set(r); done(); }, error: catchError });
    this.api.getStages(this.projectId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (r) => { this.stages.set(r); done(); }, error: catchError });
    this.api.getMembers(this.projectId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (r) => { this.members.set(r); done(); }, error: catchError });
    this.api.getCorrespondences(this.projectId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (r) => { this.correspondences.set(r); done(); }, error: catchError });
    this.api.getFiles(this.projectId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (r) => { this.files.set(r); done(); }, error: catchError });
    this.api.getStatusHistory(this.projectId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (r) => { this.history.set(r); done(); }, error: catchError });
  }
  selectTab(tab: DetailTab): void { this.tab.set(tab); this.formOpen.set(false); this.error.set(null); }
  openCreate(): void { this.editingTask.set(null); this.editingStage.set(null); this.editingCorrespondence.set(null); this.error.set(null); this.form.reset({ title: '', priority: 1, description: '', startDate: '', dueDate: '', assignedToUserId: 0, stageId: 0, taskType: '', stageName: '', stageOrder: this.stages().length + 1, stageStatus: 'NotStarted', progress: 0, stageDescription: '', stageStartDate: '', stageEndDate: '', userId: 0, projectRole: '', correspondenceType: '', subject: '', correspondenceDate: this.today(), referenceNumber: '', notes: '' }); this.formOpen.set(true); }
  editTask(row: ProjectTaskRecord): void { this.openCreate(); this.editingTask.set(row); this.editingStage.set(null); this.form.patchValue({ title: row.title, priority: row.priority, description: row.description ?? '', startDate: this.dateInput(row.startDate), dueDate: this.dateInput(row.dueDate), assignedToUserId: row.assignedToUserId ?? 0, stageId: row.stageId ?? 0, taskType: row.taskType ?? '' }); }
  editStage(row: ProjectStageRecord): void { this.openCreate(); this.editingStage.set(row); this.editingTask.set(null); this.form.patchValue({ stageName: row.name, stageOrder: row.stageOrder, stageStatus: row.status, progress: row.progressPercentage, stageDescription: row.description ?? '', stageStartDate: this.dateInput(row.startDate), stageEndDate: this.dateInput(row.endDate) }); }
  editCorrespondence(row: ProjectCorrespondenceRecord): void { this.openCreate(); this.editingCorrespondence.set(row); this.form.patchValue({ correspondenceType: row.correspondenceType, subject: row.subject, correspondenceDate: this.dateInput(row.correspondenceDate), referenceNumber: row.referenceNumber ?? '', notes: row.notes ?? '' }); }
  save(): void { if (this.saving()) return; const required = this.tab() === 'tasks' ? [this.form.controls.title] : this.tab() === 'stages' ? [this.form.controls.stageName, this.form.controls.stageOrder, this.form.controls.stageStatus] : this.tab() === 'members' ? [this.form.controls.userId] : [this.form.controls.correspondenceType, this.form.controls.subject]; if (required.some((control) => control.invalid)) { required.forEach((control) => control.markAsTouched()); return; } const v = this.form.getRawValue(); this.saving.set(true); this.error.set(null); let request: import('rxjs').Observable<unknown>;
    if (this.tab() === 'tasks') { const payload = { title: v.title.trim(), priority: v.priority, description: this.optional(v.description), startDate: this.optional(v.startDate), dueDate: this.optional(v.dueDate), assignedToUserId: this.optionalId(v.assignedToUserId), stageId: this.optionalId(v.stageId), taskType: this.optional(v.taskType) }; const existing = this.editingTask(); request = existing ? this.api.updateTask(this.projectId, existing.id, { ...payload, rowVersion: existing.rowVersion }) : this.api.createTask(this.projectId, { ...payload, parentTaskId: null }); }
    else if (this.tab() === 'stages') { const payload = { name: v.stageName.trim(), stageOrder: v.stageOrder, status: v.stageStatus, description: this.optional(v.stageDescription), startDate: this.optional(v.stageStartDate), endDate: this.optional(v.stageEndDate) }; const existing = this.editingStage(); request = existing ? this.api.updateStage(this.projectId, existing.id, { ...payload, progressPercentage: v.progress }) : this.api.createStage(this.projectId, payload); }
    else if (this.tab() === 'members') request = this.api.addMember(this.projectId, v.userId, this.optional(v.projectRole));
    else if (this.tab() === 'correspondences') { const payload = { correspondenceType: v.correspondenceType.trim(), subject: v.subject.trim(), correspondenceDate: v.correspondenceDate, referenceNumber: this.optional(v.referenceNumber), notes: this.optional(v.notes) }; const existing = this.editingCorrespondence(); request = existing ? this.api.updateCorrespondence(this.projectId, existing.id, payload) : this.api.createCorrespondence(this.projectId, payload); }
    else { this.saving.set(false); return; }
    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: () => { this.saving.set(false); this.formOpen.set(false); this.load(); }, error: (e: HttpErrorResponse) => { this.error.set(e.status === 409 ? 'projectDetail.conflict' : 'projectDetail.saveError'); this.saving.set(false); } });
  }
  onFileChange(event: Event): void { this.selectedFile.set((event.target as HTMLInputElement).files?.[0] ?? null); }
  setFileDescriptionEvent(event: Event): void { this.fileDescription.set((event.target as HTMLInputElement).value); }
  uploadFile(): void { const file = this.selectedFile(); if (!file || this.saving()) return; this.saving.set(true); this.api.uploadFile(this.projectId, file, this.fileDescription()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (row) => { this.files.update((rows) => [row, ...rows]); this.selectedFile.set(null); this.fileDescription.set(''); this.saving.set(false); }, error: () => this.saving.set(false) }); }
  markMemberLeft(row: ProjectMemberRecord): void { this.api.updateMember(this.projectId, row.id, row.projectRole, new Date().toISOString()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (updated) => this.members.update((rows) => rows.map((item) => item.id === updated.id ? updated : item)), error: () => this.error.set('projectDetail.saveError') }); }
  downloadFile(file: ProjectFileRecord): void { this.api.downloadFile(this.projectId, file.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({ next: (blob) => { const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = file.fileName; anchor.click(); URL.revokeObjectURL(url); }, error: () => this.error.set('projectDetail.downloadError') }); }
  taskStatus(status: number): TranslationKey { return (['projectDetail.taskTodo', 'projectDetail.taskInProgress', 'projectDetail.taskCompleted', 'projectDetail.taskCancelled'] as const)[status] ?? 'projectDetail.unknown'; }
  projectStatus(status: number | undefined): TranslationKey { return status === undefined ? 'projectDetail.unknown' : (['project.status.0', 'project.status.1', 'project.status.2', 'project.status.3', 'project.status.4'] as const)[status] ?? 'projectDetail.unknown'; }
  priority(value: number): TranslationKey { return (['projectDetail.priorityLow', 'projectDetail.priorityMedium', 'projectDetail.priorityHigh', 'projectDetail.priorityUrgent'] as const)[value] ?? 'projectDetail.unknown'; }
  date(value: string | null): string { if (!value) return '—'; return new Intl.DateTimeFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium' }).format(new Date(value)); }
  money(value: number): string { return new Intl.NumberFormat(this.language.language() === 'ar' ? 'ar-SA' : 'en-US', { style: 'currency', currency: 'SAR', maximumFractionDigits: 2 }).format(value); }
  t(key: TranslationKey): string { return this.language.translate(key); }
  private today(): string { return new Date().toISOString().slice(0, 10); }
  private optional(value: string): string | null { return value.trim() || null; }
  private optionalId(value: number): number | null { return value > 0 ? value : null; }
  private dateInput(value: string | null): string { return value?.slice(0, 10) ?? ''; }
}
