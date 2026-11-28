import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Project } from '../models/project.model';

export interface CreateProjectRequest {
  customerId: number;
  projectCode: string;
  name: string;
  budgetAmount: number;
  sourceQuotationId: number | null;
  projectManagerId: number | null;
  description: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface UpdateProjectRequest {
  name: string;
  budgetAmount: number;
  description: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  projectManagerId: number | null;
  rowVersion: string;
}

export interface ChangeProjectStatusRequest {
  status: Project['status'];
  reason: string | null;
  rowVersion: string;
}

@Injectable({ providedIn: 'root' })
export class ProjectApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/projects';
  getProjects(): Observable<Project[]> { return this.http.get<Project[]>(this.baseUrl); }
  getProject(id: number): Observable<Project> { return this.http.get<Project>(`${this.baseUrl}/${id}`); }
  createProject(request: CreateProjectRequest): Observable<Project> { return this.http.post<Project>(this.baseUrl, request); }
  updateProject(id: number, request: UpdateProjectRequest): Observable<Project> { return this.http.put<Project>(`${this.baseUrl}/${id}`, request); }
  changeStatus(id: number, request: ChangeProjectStatusRequest): Observable<Project> { return this.http.post<Project>(`${this.baseUrl}/${id}/status`, request); }
}
