import mongoose from 'mongoose';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Activity } from '../models/Activity';
import { AppError } from '../middleware/errorHandler';
import { CreateProjectInput, UpdateProjectInput } from '../validators/project.validator';
import { canAdminProject, getUserProjectRole, isSuperAdminRole } from '../utils/permissions';

export class ProjectService {
  async createProject(userId: string, data: CreateProjectInput) {
    const memberIds = Array.from(
      new Set([userId, ...(data.members || [])])
    );

    const memberRoles = memberIds.map((id) => ({
      user: new mongoose.Types.ObjectId(id),
      role: id === userId ? 'admin' : 'member',
    }));

    const project = await Project.create({
      ...data,
      owner: userId,
      members: memberIds,
      memberRoles,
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
    const query = isSuperAdminRole(userRole)
      ? {}
      : { $or: [{ owner: userId }, { members: userId }] };

    const projects = await Project.find(query)
      .populate('owner', 'name email role avatar')
      .populate('members', 'name email role avatar')
      .sort({ createdAt: -1 });

    const projectsWithStats = await Promise.all(
      projects.map(async (project) => {
        if (!project.inviteCode) {
          project.inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();
          await project.save();
        }

        const [totalTasks, completedTasks] = await Promise.all([
          Task.countDocuments({ project: project._id }),
          Task.countDocuments({ project: project._id, status: 'done' }),
        ]);

        return {
          ...project.toObject(),
          projectRole: isSuperAdminRole(userRole)
            ? getUserProjectRole(project, userId) || 'admin'
            : getUserProjectRole(project, userId),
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

    const projectRole = getUserProjectRole(project, userId);
    if (!projectRole && !isSuperAdminRole(userRole)) {
      throw new AppError('Access denied', 403);
    }

    const [totalTasks, completedTasks, inProgressTasks, todoTasks] = await Promise.all([
      Task.countDocuments({ project: projectId }),
      Task.countDocuments({ project: projectId, status: 'done' }),
      Task.countDocuments({ project: projectId, status: 'in-progress' }),
      Task.countDocuments({ project: projectId, status: 'todo' }),
    ]);

    return {
      ...project.toObject(),
      projectRole: projectRole || 'admin',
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

    if (!canAdminProject(project, userId, userRole)) {
      throw new AppError('Only project owner, project admin, or super admin can update', 403);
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

    if (project.owner.toString() !== userId && !isSuperAdminRole(userRole)) {
      throw new AppError('Only project owner or super admin can delete', 403);
    }

    await Task.deleteMany({ project: projectId });
    await project.deleteOne();

    await Activity.create({
      user: userId,
      action: 'project_deleted',
      description: `Deleted project: ${project.name}`,
    });

    return { message: 'Project deleted successfully' };
  }

  async addMember(
    projectId: string,
    userId: string,
    userRole: string,
    memberId: string,
    role: 'admin' | 'member' = 'member'
  ) {
    const project = await Project.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (!canAdminProject(project, userId, userRole)) {
      throw new AppError('Only project owner, project admin, or super admin can add members', 403);
    }

    if (project.members.some((m) => m.toString() === memberId)) {
      throw new AppError('User is already a member', 400);
    }

    project.members.push(new mongoose.Types.ObjectId(memberId));
    project.memberRoles = project.memberRoles || [];
    project.memberRoles.push({
      user: new mongoose.Types.ObjectId(memberId),
      role: role === 'admin' ? 'admin' : 'member',
    });
    await project.save();

    await Activity.create({
      user: userId,
      project: project._id,
      action: 'member_added',
      description: 'Added a new member to the project',
    });

    return project.populate('owner members', 'name email role avatar');
  }

  async updateMemberRole(
    projectId: string,
    userId: string,
    userRole: string,
    memberId: string,
    newRole: 'admin' | 'member'
  ) {
    const project = await Project.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (project.owner.toString() !== userId && !isSuperAdminRole(userRole)) {
      throw new AppError('Only project owner or super admin can change project roles', 403);
    }

    if (project.owner.toString() === memberId) {
      throw new AppError('Cannot change the project owner role', 400);
    }

    if (newRole !== 'admin' && newRole !== 'member') {
      throw new AppError('Invalid project role', 400);
    }

    if (!project.members.some((m) => m.toString() === memberId)) {
      throw new AppError('User is not a member of this project', 404);
    }

    project.memberRoles = project.memberRoles || [];
    const existing = project.memberRoles.find((mr) => mr.user.toString() === memberId);
    if (existing) {
      existing.role = newRole;
    } else {
      project.memberRoles.push({
        user: new mongoose.Types.ObjectId(memberId),
        role: newRole,
      });
    }

    await project.save();

    return project.populate('owner members', 'name email role avatar');
  }

  async removeMember(
    projectId: string,
    userId: string,
    userRole: string,
    memberId: string
  ) {
    const project = await Project.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    if (!canAdminProject(project, userId, userRole)) {
      throw new AppError('Only project owner, project admin, or super admin can remove members', 403);
    }

    if (project.owner.toString() === memberId) {
      throw new AppError('Cannot remove project owner', 400);
    }

    project.members = project.members.filter((m) => m.toString() !== memberId);
    project.memberRoles = (project.memberRoles || []).filter(
      (mr) => mr.user.toString() !== memberId
    );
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
