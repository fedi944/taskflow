import { User } from './user.model';
import { Project } from './project.model';

export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  _id: string;
  title: string;
  description: string;
  project: Project | string;
  assignedTo?: User;
  createdBy: User;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  project: string;
  assignedTo?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  dueDate: string;
}

export interface UpdateTaskRequest extends Partial<CreateTaskRequest> {}
