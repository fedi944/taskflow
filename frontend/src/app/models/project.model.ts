import { User } from './user.model';

export type ProjectStatus = 'active' | 'completed' | 'on-hold' | 'archived';

export interface Project {
  _id: string;
  name: string;
  description: string;
  owner: User;
  members: User[];
  status: ProjectStatus;
  startDate: Date;
  deadline: Date;
  createdAt: Date;
  updatedAt: Date;
  stats?: ProjectStats;
}

export interface ProjectStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks?: number;
  todoTasks?: number;
  progress: number;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
  startDate: string;
  deadline: string;
  status?: ProjectStatus;
  members?: string[];
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {}
