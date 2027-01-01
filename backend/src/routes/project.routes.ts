import { Router } from 'express';
import { ProjectController } from '../controllers/project.controller';
import { authenticate } from '../middleware/auth';

const router = Router();
const projectController = new ProjectController();

router.use(authenticate);

router.post('/', projectController.createProject);
router.get('/', projectController.getAllProjects);
router.get('/:id', projectController.getProjectById);
router.put('/:id', projectController.updateProject);
router.delete('/:id', projectController.deleteProject);
router.post('/:id/members', projectController.addMember);
router.patch('/:id/members/:userId/role', projectController.updateMemberRole);
router.delete('/:id/members/:userId', projectController.removeMember);

export default router;
