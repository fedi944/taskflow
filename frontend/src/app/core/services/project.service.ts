import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Project, CreateProjectRequest, UpdateProjectRequest } from '../../models/project.model';
import { ApiResponse } from '../../models/api-response.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly baseUrl = `${environment.apiUrl}/projects`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Project[]>> {
    return this.http.get<ApiResponse<Project[]>>(this.baseUrl);
  }

  getById(id: string): Observable<ApiResponse<Project>> {
    return this.http.get<ApiResponse<Project>>(`${this.baseUrl}/${id}`);
  }

  create(data: CreateProjectRequest): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(this.baseUrl, data);
  }

  update(id: string, data: UpdateProjectRequest): Observable<ApiResponse<Project>> {
    return this.http.put<ApiResponse<Project>>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`);
  }

  addMember(projectId: string, userId: string, role: 'admin' | 'member' = 'member'): Observable<ApiResponse<Project>> {
    return this.http.post<ApiResponse<Project>>(
      `${this.baseUrl}/${projectId}/members`,
      { userId, role }
    );
  }

  updateMemberRole(projectId: string, userId: string, role: 'admin' | 'member'): Observable<ApiResponse<Project>> {
    return this.http.patch<ApiResponse<Project>>(
      `${this.baseUrl}/${projectId}/members/${userId}/role`,
      { role }
    );
  }

  removeMember(projectId: string, userId: string): Observable<ApiResponse<Project>> {
    return this.http.delete<ApiResponse<Project>>(
      `${this.baseUrl}/${projectId}/members/${userId}`
    );
  }
}
