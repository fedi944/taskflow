import { Activity } from './activity.model';
import { Task } from './task.model';

export interface DashboardStats {
  stats: {
    totalProjects: number;
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    overdueTasks: number;
  };
  tasksByStatus: {
    todo: number;
    inProgress: number;
    review: number;
    done: number;
  };
  tasksByPriority: {
    low: number;
    medium: number;
    high: number;
    urgent: number;
  };
  recentActivity: Activity[];
  upcomingDeadlines: Task[];
  projectStats: ProjectProgressStat[];
}

export interface ProjectProgressStat {
  id: string;
  name: string;
  total: number;
  completed: number;
  progress: number;
}
