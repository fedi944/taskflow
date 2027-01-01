import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { CommentService } from '../services/comment.service';
import { createCommentSchema } from '../validators/comment.validator';

const commentService = new CommentService();

export class CommentController {
  async createComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = createCommentSchema.parse(req.body);
      const comment = await commentService.createComment(
        req.params.taskId,
        req.user!.userId,
        validatedData
      );

      res.status(201).json({
        success: true,
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTaskComments(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const comments = await commentService.getTaskComments(
        req.params.taskId,
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        success: true,
        data: comments,
      });
    } catch (error) {
      next(error);
    }
  }
}
