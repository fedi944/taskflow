import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { ProjectService } from '../services/project.service';
import { createProjectSchema, updateProjectSchema } from '../validators/project.validator';

const projectService = new ProjectService();

export class ProjectController {
  async createProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = createProjectSchema.parse(req.body);
      const project = await projectService.createProject(req.user!.userId, validatedData);

      res.status(201).json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllProjects(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const projects = await projectService.getAllProjects(
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        success: true,
        data: projects,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProjectById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const project = await projectService.getProjectById(
        req.params.id,
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = updateProjectSchema.parse(req.body);
      const project = await projectService.updateProject(
        req.params.id,
        req.user!.userId,
        req.user!.role,
        validatedData
      );

      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await projectService.deleteProject(
        req.params.id,
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async addMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { userId, role } = req.body;
      const project = await projectService.addMember(
        req.params.id,
        req.user!.userId,
        req.user!.role,
        userId,
        role
      );

      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateMemberRole(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const project = await projectService.updateMemberRole(
        req.params.id,
        req.user!.userId,
        req.user!.role,
        req.params.userId,
        req.body.role
      );

      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }

  async removeMember(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const project = await projectService.removeMember(
        req.params.id,
        req.user!.userId,
        req.user!.role,
        req.params.userId
      );

      res.status(200).json({
        success: true,
        data: project,
      });
    } catch (error) {
      next(error);
    }
  }
}
