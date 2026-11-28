import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateProjectStageRequest, CreateProjectTaskRequest, ProjectCorrespondenceRecord, ProjectCorrespondenceRequest, ProjectFileRecord, ProjectMemberRecord, ProjectStageRecord, ProjectStatusHistoryRecord, ProjectTaskRecord, UpdateProjectFileRequest, UpdateProjectStageRequest, UpdateProjectTaskRequest } from '../models/project-workspace.model';
@Injectable({ providedIn: 'root' })
export class ProjectWorkspaceApi {
  private readonly http = inject(HttpClient);
  getStages(projectId: number): Observable<ProjectStageRecord[]> { return this.http.get<ProjectStageRecord[]>(`/api/projects/${projectId}/stages`); }
  getStatusHistory(projectId: number): Observable<ProjectStatusHistoryRecord[]> { return this.http.get<ProjectStatusHistoryRecord[]>(`/api/projects/${projectId}/status-history`); }
  createStage(projectId: number, request: CreateProjectStageRequest): Observable<ProjectStageRecord> { return this.http.post<ProjectStageRecord>(`/api/projects/${projectId}/stages`, request); }
  updateStage(projectId: number, id: number, request: UpdateProjectStageRequest): Observable<ProjectStageRecord> { return this.http.put<ProjectStageRecord>(`/api/projects/${projectId}/stages/${id}`, request); }
  getTasks(projectId: number, stageId?: number): Observable<ProjectTaskRecord[]> { return this.http.get<ProjectTaskRecord[]>(`/api/projects/${projectId}/tasks`, { params: stageId ? { stageId } : {} }); }
  createTask(projectId: number, request: CreateProjectTaskRequest): Observable<ProjectTaskRecord> { return this.http.post<ProjectTaskRecord>(`/api/projects/${projectId}/tasks`, request); }
  updateTask(projectId: number, id: number, request: UpdateProjectTaskRequest): Observable<ProjectTaskRecord> { return this.http.put<ProjectTaskRecord>(`/api/projects/${projectId}/tasks/${id}`, request); }
  getMembers(projectId: number): Observable<ProjectMemberRecord[]> { return this.http.get<ProjectMemberRecord[]>(`/api/projects/${projectId}/members`); }
  addMember(projectId: number, userId: number, projectRole: string | null): Observable<ProjectMemberRecord> { return this.http.post<ProjectMemberRecord>(`/api/projects/${projectId}/members`, { userId, joinedAt: new Date().toISOString(), projectRole }); }
  updateMember(projectId: number, id: number, projectRole: string | null, leftAt: string | null): Observable<ProjectMemberRecord> { return this.http.put<ProjectMemberRecord>(`/api/projects/${projectId}/members/${id}`, { projectRole, leftAt }); }
  getCorrespondences(projectId: number): Observable<ProjectCorrespondenceRecord[]> { return this.http.get<ProjectCorrespondenceRecord[]>(`/api/projects/${projectId}/correspondences`); }
  createCorrespondence(projectId: number, request: ProjectCorrespondenceRequest): Observable<ProjectCorrespondenceRecord> { return this.http.post<ProjectCorrespondenceRecord>(`/api/projects/${projectId}/correspondences`, request); }
  updateCorrespondence(projectId: number, id: number, request: ProjectCorrespondenceRequest): Observable<ProjectCorrespondenceRecord> { return this.http.put<ProjectCorrespondenceRecord>(`/api/projects/${projectId}/correspondences/${id}`, request); }
  getFiles(projectId: number): Observable<ProjectFileRecord[]> { return this.http.get<ProjectFileRecord[]>(`/api/projects/${projectId}/files`); }
  uploadFile(projectId: number, file: File, description: string): Observable<ProjectFileRecord> { const form = new FormData(); form.append('File', file, file.name); if (description.trim()) form.append('Description', description.trim()); return this.http.post<ProjectFileRecord>(`/api/projects/${projectId}/files/upload`, form); }
  downloadFile(projectId: number, id: number): Observable<Blob> { return this.http.get(`/api/projects/${projectId}/files/${id}/download`, { responseType: 'blob' }); }
  updateFile(projectId: number, id: number, request: UpdateProjectFileRequest): Observable<ProjectFileRecord> { return this.http.put<ProjectFileRecord>(`/api/projects/${projectId}/files/${id}`, request); }
}
