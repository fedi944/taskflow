import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { TeamService } from '../services/team.service';

const teamService = new TeamService();

export class TeamController {
  async getAllUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await teamService.getAllUsers();

      res.status(200).json({
        success: true,
        data: users,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProjectMembers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const members = await teamService.getProjectMembers(
        req.params.projectId,
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        success: true,
        data: members,
      });
    } catch (error) {
      next(error);
    }
  }
}
