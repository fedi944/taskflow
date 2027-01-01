import { User } from './user.model';

export interface Comment {
  _id: string;
  task: string;
  author: User;
  content: string;
  createdAt: Date;
}

export interface CreateCommentRequest {
  content: string;
}
