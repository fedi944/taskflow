import { Router } from 'express';
import { CommentController } from '../controllers/comment.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const commentController = new CommentController();

router.use(authenticate);

router.post('/:taskId/comments', commentController.createComment);
router.get('/:taskId/comments', commentController.getTaskComments);

export default router;
