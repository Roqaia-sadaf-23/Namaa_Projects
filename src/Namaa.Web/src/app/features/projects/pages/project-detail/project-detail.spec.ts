import { ActivatedRoute } from '@angular/router';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProjectApi } from '../../../../core/services/project-api';
import { ProjectWorkspaceApi } from '../../../../core/services/project-workspace-api';
import { ProjectDetail } from './project-detail';

describe('ProjectDetail', () => {
  const nestedApi = { getTasks: vi.fn(), getStages: vi.fn(), getMembers: vi.fn(), getCorrespondences: vi.fn(), getFiles: vi.fn(), getStatusHistory: vi.fn(), createTask: vi.fn() };
  const projectApi = { getProject: vi.fn() };
  beforeEach(async () => {
    vi.resetAllMocks(); projectApi.getProject.mockReturnValue(of({ id: 4, customerId: 2, sourceQuotationId: null, projectManagerId: null, projectCode: 'P-4', name: 'Test project', description: null, location: null, startDate: null, endDate: null, actualCompletionDate: null, status: 0, progressPercentage: 0, budgetAmount: 0, createdByUserId: 1, createdAt: '', updatedAt: null, rowVersion: 'AQID' }));
    nestedApi.getTasks.mockReturnValue(of([])); nestedApi.getStages.mockReturnValue(of([])); nestedApi.getMembers.mockReturnValue(of([])); nestedApi.getCorrespondences.mockReturnValue(of([])); nestedApi.getFiles.mockReturnValue(of([])); nestedApi.getStatusHistory.mockReturnValue(of([]));
    nestedApi.createTask.mockReturnValue(of({ id: 1 }));
    await TestBed.configureTestingModule({ imports: [ProjectDetail], providers: [provideZonelessChangeDetection(), { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '4' } } } }, { provide: ProjectApi, useValue: projectApi }, { provide: ProjectWorkspaceApi, useValue: nestedApi }] }).compileComponents();
  });
  it('loads the project and all nested workspace collections', () => { const fixture = TestBed.createComponent(ProjectDetail); fixture.detectChanges(); expect(projectApi.getProject).toHaveBeenCalledWith(4); expect(nestedApi.getTasks).toHaveBeenCalledWith(4); expect(nestedApi.getStages).toHaveBeenCalledWith(4); });
  it('sends the verified project task creation request', () => { const fixture = TestBed.createComponent(ProjectDetail); fixture.detectChanges(); const page = fixture.componentInstance; page.selectTab('tasks'); page.openCreate(); page.form.controls.title.setValue('Prepare site'); page.save(); expect(nestedApi.createTask).toHaveBeenCalledWith(4, { title: 'Prepare site', priority: 1, description: null, startDate: null, dueDate: null, assignedToUserId: null, parentTaskId: null, stageId: null, taskType: null }); });
});
