import mongoose from 'mongoose';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Activity } from '../models/Activity';
import { AppError } from '../middleware/errorHandler';
import { CreateProjectInput, UpdateProjectInput } from '../validators/project.validator';

export class ProjectService {
  async createProject(userId: string, data: CreateProjectInput) {
    const project = await Project.create({
      ...data,
      owner: userId,
      members: [userId, ...(data.members || [])],
    });

    await Activity.create({
      user: userId,
      project: project._id,
      action: 'project_created',
      description: `Created project: ${project.name}`,
    });

    return project.populate('owner members', 'name email role avatar');
  }

  async getAllProjects(userId: string, userRole: string) {
    const query = userRole === 'admin' 
      ? { $or: [{ owner: userId }, { members: userId }] }
      : { members: userId };

    const projects = await Project.find(query)
      .populate('owner', 'name email role avatar')
      .populate('members', 'name email role avatar')
      .sort({ createdAt: -1 });

    // Get task counts for each project
    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        const totalTasks = await Task.countDocuments({ project: project._id });
        const completedTasks = await Task.countDocuments({
          project: project._id,
          status: 'done',
        });

        return {
          ...project.toObject(),
          stats: {
            totalTasks,
            completedTasks,
            progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
          },
        };
      })
    );

    return projectsWithStats;
  }

  async getProjectById(projectId: string, userId: string, userRole: string) {
    const project = await Project.findById(projectId)
      .populate('owner', 'name email role avatar')
      .populate('members', 'name email role avatar');

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (!project.inviteCode) {
      project.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      await project.save();
    }

    // Check authorization
    const isMember = project.members.some(
      (member: any) => member._id.toString() === userId
    );
    const isOwner = project.owner._id.toString() === userId;

    if (!isOwner && !isMember) {
      throw new AppError('Access denied', 403);
    }

    // Get task statistics
    const totalTasks = await Task.countDocuments({ project: projectId });
    const completedTasks = await Task.countDocuments({
      project: projectId,
      status: 'done',
    });
    const inProgressTasks = await Task.countDocuments({
      project: projectId,
      status: 'in-progress',
    });
    const todoTasks = await Task.countDocuments({
      project: projectId,
      status: 'todo',
    });

    return {
      ...project.toObject(),
      stats: {
        totalTasks,
        completedTasks,
        inProgressTasks,
        todoTasks,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      },
    };
  }

  async updateProject(
    projectId: string,
    userId: string,
    userRole: string,
    data: UpdateProjectInput
  ) {
    const project = await Project.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (!project.inviteCode) {
      project.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      await project.save();
    }

    if (project.owner.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Only project owner can update', 403);
    }

    Object.assign(project, data);
    await project.save();

    await Activity.create({
      user: userId,
      project: project._id,
      action: 'project_updated',
      description: `Updated project: ${project.name}`,
    });

    return project.populate('owner members', 'name email role avatar');
  }

  async deleteProject(projectId: string, userId: string, userRole: string) {
    const project = await Project.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (!project.inviteCode) {
      project.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      await project.save();
    }

    if (project.owner.toString() !== userId && userRole !== 'admin') {
      throw new AppError('Only project owner can delete', 403);
    }

    // Delete all associated tasks
    await Task.deleteMany({ project: projectId });

    await project.deleteOne();

    await Activity.create({
      user: userId,
      action: 'project_deleted',
      description: `Deleted project: ${project.name}`,
    });

    return { message: 'Project deleted successfully' };
  }

  async addMember(projectId: string, userId: string, memberId: string) {
    const project = await Project.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (!project.inviteCode) {
      project.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      await project.save();
    }

    if (project.owner.toString() !== userId) {
      throw new AppError('Only project owner can add members', 403);
    }

    if (project.members.some((m) => m.toString() === memberId)) {
      throw new AppError('User is already a member', 400);
    }

    project.members.push(new mongoose.Types.ObjectId(memberId));
    await project.save();

    await Activity.create({
      user: userId,
      project: project._id,
      action: 'member_added',
      description: 'Added a new member to the project',
    });

    return project.populate('owner members', 'name email role avatar');
  }

  async removeMember(projectId: string, userId: string, memberId: string) {
    const project = await Project.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (!project.inviteCode) {
      project.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      await project.save();
    }

    if (project.owner.toString() !== userId) {
      throw new AppError('Only project owner can remove members', 403);
    }

    if (project.owner.toString() === memberId) {
      throw new AppError('Cannot remove project owner', 400);
    }

    project.members = project.members.filter((m) => m.toString() !== memberId);
    await project.save();

    await Activity.create({
      user: userId,
      project: project._id,
      action: 'member_removed',
      description: 'Removed a member from the project',
    });

    return project.populate('owner members', 'name email role avatar');
  }
}
