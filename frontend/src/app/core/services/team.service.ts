import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, UserRole, UserWithStats } from '../../models/user.model';
import { ApiResponse } from '../../models/api-response.model';
import { environment } from '../../../environments/environment';

export interface AddMemberRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  projectIds?: string[];
}

export interface JoinProjectResponse {
  projectId: string;
  projectName: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  private readonly baseUrl = `${environment.apiUrl}/team`;

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<ApiResponse<UserWithStats[]>> {
    return this.http.get<ApiResponse<UserWithStats[]>>(this.baseUrl);
  }

  addMember(data: AddMemberRequest): Observable<ApiResponse<UserWithStats>> {
    return this.http.post<ApiResponse<UserWithStats>>(`${this.baseUrl}/members`, data);
  }

  updateMemberRole(userId: string, role: UserRole): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.baseUrl}/${userId}/role`, { role });
  }

  removeMember(userId: string): Observable<ApiResponse<{ message: string }>> {
    return this.http.delete<ApiResponse<{ message: string }>>(`${this.baseUrl}/${userId}`);
  }

  joinByCode(code: string): Observable<ApiResponse<JoinProjectResponse>> {
    return this.http.post<ApiResponse<JoinProjectResponse>>(`${this.baseUrl}/join`, { code });
  }

  getProjectMembers(projectId: string): Observable<ApiResponse<UserWithStats[]>> {
    return this.http.get<ApiResponse<UserWithStats[]>>(
      `${this.baseUrl}/projects/${projectId}`
    );
  }
}
