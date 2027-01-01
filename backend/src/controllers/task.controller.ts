import { Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { TaskService } from '../services/task.service';
import { createTaskSchema, updateTaskSchema } from '../validators/task.validator';

const taskService = new TaskService();

export class TaskController {
  async createTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = createTaskSchema.parse(req.body);
      const task = await taskService.createTask(req.user!.userId, req.user!.role, validatedData);

      res.status(201).json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllTasks(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const filters = {
        status: req.query.status as string,
        priority: req.query.priority as string,
        assignedTo: req.query.assignedTo as string,
        project: req.query.project as string,
        myTasks: req.query.myTasks === 'true',
        sortBy: req.query.sortBy as string,
      };

      const tasks = await taskService.getAllTasks(
        req.user!.userId,
        req.user!.role,
        filters
      );

      res.status(200).json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTaskById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const task = await taskService.getTaskById(
        req.params.id,
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validatedData = updateTaskSchema.parse(req.body);
      const task = await taskService.updateTask(
        req.params.id,
        req.user!.userId,
        req.user!.role,
        validatedData
      );

      res.status(200).json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTask(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await taskService.deleteTask(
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

  async getTasksByProject(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const tasks = await taskService.getTasksByProject(
        req.params.projectId,
        req.user!.userId,
        req.user!.role
      );

      res.status(200).json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      next(error);
    }
  }
}
