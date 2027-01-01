import { Comment } from '../models/Comment';
import { Task } from '../models/Task';
import { Project } from '../models/Project';
import { Activity } from '../models/Activity';
import { AppError } from '../middleware/errorHandler';
import { CreateCommentInput } from '../validators/comment.validator';

export class CommentService {
  async createComment(taskId: string, userId: string, data: CreateCommentInput) {
    // Verify task exists and user has access
    const task = await Task.findById(taskId).populate('project', 'owner members');

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    const project = task.project as any;
    const isMember = project.members.some((m: any) => m.toString() === userId);
    const isOwner = project.owner.toString() === userId;

    if (!isOwner && !isMember) {
      throw new AppError('Access denied', 403);
    }

    const comment = await Comment.create({
      task: taskId,
      author: userId,
      content: data.content,
    });

    await Activity.create({
      user: userId,
      project: project._id,
      task: taskId,
      action: 'comment_added',
      description: `Added a comment on task: ${task.title}`,
    });

    return comment.populate('author', 'name email avatar');
  }

  async getTaskComments(taskId: string, userId: string, userRole: string) {
    // Verify task exists and user has access
    const task = await Task.findById(taskId).populate('project', 'owner members');

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    const project = task.project as any;
    const isMember = project.members.some((m: any) => m.toString() === userId);
    const isOwner = project.owner.toString() === userId;

    if (!isOwner && !isMember) {
      throw new AppError('Access denied', 403);
    }

    const comments = await Comment.find({ task: taskId })
      .populate('author', 'name email avatar')
      .sort({ createdAt: -1 });

    return comments;
  }
}
