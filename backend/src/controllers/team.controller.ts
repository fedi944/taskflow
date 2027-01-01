import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { TeamService } from '../services/team.service';

const teamService = new TeamService();

export class TeamController {
  async getAllUsers(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const users = await teamService.getAllUsers();
      res.status(200).json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  }

  async addMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const member = await teamService.addMember(
        req.user!.userId,
        req.user!.role,
        req.body
      );
      res.status(201).json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }

  async updateMemberRole(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const member = await teamService.updateMemberRole(
        req.params.id,
        req.user!.userId,
        req.user!.role,
        req.body.role
      );
      res.status(200).json({ success: true, data: member });
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await teamService.removeMember(
        req.params.id,
        req.user!.userId,
        req.user!.role
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async joinByCode(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await teamService.joinByCode(
        req.user!.userId,
        req.body.code
      );
      res.status(200).json({ success: true, data: result });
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
      res.status(200).json({ success: true, data: members });
    } catch (error) {
      next(error);
    }
  }
}
