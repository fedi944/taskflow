import { Router } from 'express';
import { TeamController } from '../controllers/team.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const teamController = new TeamController();

router.use(authenticate);

router.get('/', teamController.getAllUsers);
router.get('/projects/:projectId', teamController.getProjectMembers);

export default router;
