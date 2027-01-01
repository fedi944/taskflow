import { User } from './user.model';

export type ActivityAction =
  | 'project_created'
  | 'project_updated'
  | 'project_deleted'
  | 'task_created'
  | 'task_updated'
  | 'task_assigned'
  | 'task_status_changed'
  | 'task_deleted'
  | 'comment_added'
  | 'member_added'
  | 'member_removed';

export interface Activity {
  _id: string;
  user: User;
  project?: { _id: string; name: string };
  task?: { _id: string; title: string };
  action: ActivityAction;
  description: string;
  createdAt: Date;
}
