import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserWithStats } from '../../models/user.model';
import { ApiResponse } from '../../models/api-response.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TeamService {
  private readonly baseUrl = `${environment.apiUrl}/team`;

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<ApiResponse<UserWithStats[]>> {
    return this.http.get<ApiResponse<UserWithStats[]>>(this.baseUrl);
  }

  getProjectMembers(projectId: string): Observable<ApiResponse<UserWithStats[]>> {
    return this.http.get<ApiResponse<UserWithStats[]>>(
      `${this.baseUrl}/projects/${projectId}`
    );
  }
}
