import { Router } from 'express';
import { TeamController } from '../controllers/team.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const teamController = new TeamController();

router.use(authenticate);

router.get('/', teamController.getAllUsers);
router.post('/members', teamController.addMember);
router.post('/join', teamController.joinByCode);
router.patch('/:id/role', teamController.updateMemberRole);
router.delete('/:id', teamController.removeMember);
router.get('/projects/:projectId', teamController.getProjectMembers);

export default router;
