import { ActivatedRoute } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProjectApi } from '../../../../core/services/project-api';
import { ProjectWorkspaceApi } from '../../../../core/services/project-workspace-api';
import { ProjectDetail } from './project-detail';

describe('ProjectDetail', () => {
  const nestedApi = { getTasks: vi.fn(), getStages: vi.fn(), getMembers: vi.fn(), getCorrespondences: vi.fn(), getFiles: vi.fn(), getStatusHistory: vi.fn(), createTask: vi.fn(), updateFile: vi.fn(), updateMember: vi.fn() };
  const projectApi = { getProject: vi.fn() };
  beforeEach(async () => {
    vi.resetAllMocks(); projectApi.getProject.mockReturnValue(of({ id: 4, customerId: 2, sourceQuotationId: null, projectManagerId: null, projectCode: 'P-4', name: 'Test project', description: null, location: null, startDate: null, endDate: null, actualCompletionDate: null, status: 0, progressPercentage: 0, budgetAmount: 0, createdByUserId: 1, createdAt: '', updatedAt: null, rowVersion: 'AQID' }));
    nestedApi.getTasks.mockReturnValue(of([])); nestedApi.getStages.mockReturnValue(of([])); nestedApi.getMembers.mockReturnValue(of([])); nestedApi.getCorrespondences.mockReturnValue(of([])); nestedApi.getFiles.mockReturnValue(of([])); nestedApi.getStatusHistory.mockReturnValue(of([]));
    nestedApi.createTask.mockReturnValue(of({ id: 1 }));
    nestedApi.updateFile.mockImplementation((projectId: number, id: number, request: { description: string | null }) => of({ id, projectId, uploadedByUserId: 1, fileName: 'contract.pdf', contentType: 'application/pdf', fileSizeBytes: 128, description: request.description, uploadedAt: '2026-01-01T00:00:00Z' }));
    nestedApi.updateMember.mockImplementation((projectId: number, id: number, projectRole: string | null, leftAt: string | null) => of({ id, projectId, userId: 9, projectRole, joinedAt: '2026-01-01T00:00:00Z', leftAt }));
    await TestBed.configureTestingModule({ imports: [ProjectDetail], providers: [provideZonelessChangeDetection(), { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '4' } } } }, { provide: ProjectApi, useValue: projectApi }, { provide: ProjectWorkspaceApi, useValue: nestedApi }] }).compileComponents();
  });
  it('loads the project and all nested workspace collections', () => { const fixture = TestBed.createComponent(ProjectDetail); fixture.detectChanges(); expect(projectApi.getProject).toHaveBeenCalledWith(4); expect(nestedApi.getTasks).toHaveBeenCalledWith(4); expect(nestedApi.getStages).toHaveBeenCalledWith(4); });
  it('sends the verified project task creation request', () => { const fixture = TestBed.createComponent(ProjectDetail); fixture.detectChanges(); const page = fixture.componentInstance; page.selectTab('tasks'); page.openCreate(); page.form.controls.title.setValue('Prepare site'); page.save(); expect(nestedApi.createTask).toHaveBeenCalledWith(4, { title: 'Prepare site', priority: 1, description: null, startDate: null, dueDate: null, assignedToUserId: null, parentTaskId: null, stageId: null, taskType: null }); });
  it('updates project file metadata using the verified description contract', () => { const fixture = TestBed.createComponent(ProjectDetail); fixture.detectChanges(); const page = fixture.componentInstance; const file = { id: 8, projectId: 4, uploadedByUserId: 1, fileName: 'contract.pdf', contentType: 'application/pdf', fileSizeBytes: 128, description: null, uploadedAt: '2026-01-01T00:00:00Z' }; page.files.set([file]); page.editFileDescription(file); page.setFileDescriptionEvent({ target: { value: 'Signed agreement' } } as unknown as Event); page.saveFileDescription(); expect(nestedApi.updateFile).toHaveBeenCalledWith(4, 8, { description: 'Signed agreement' }); expect(page.files()[0].description).toBe('Signed agreement'); });
  it('updates a project member role while preserving membership dates', () => { const fixture = TestBed.createComponent(ProjectDetail); fixture.detectChanges(); const page = fixture.componentInstance; const member = { id: 6, projectId: 4, userId: 9, projectRole: 'Observer', joinedAt: '2026-01-01T00:00:00Z', leftAt: null }; page.selectTab('members'); page.editMemberRole(member); page.form.controls.projectRole.setValue('Coordinator'); page.save(); expect(nestedApi.updateMember).toHaveBeenCalledWith(4, 6, 'Coordinator', null); });
});
