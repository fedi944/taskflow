import { Task } from '../models/Task';
import { Project } from '../models/Project';
import { Activity } from '../models/Activity';
import { Comment } from '../models/Comment';
import { AppError } from '../middleware/errorHandler';
import { CreateTaskInput, UpdateTaskInput } from '../validators/task.validator';
import { canAdminProject, isSuperAdminRole } from '../utils/permissions';

export class TaskService {
  async createTask(userId: string, userRole: string, data: CreateTaskInput) {
    // Verify project exists and user has access
    const project = await Project.findById(data.project);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const isMember = project.members.some((m) => m.toString() === userId);
    const isOwner = project.owner.toString() === userId;

    if (!isOwner && !isMember && !isSuperAdminRole(userRole)) {
      throw new AppError('Access denied', 403);
    }

    const taskData: any = {
      ...data,
      createdBy: userId,
    };

    if (!taskData.assignedTo) {
      delete taskData.assignedTo;
    }

    const task = await Task.create(taskData);

    await Activity.create({
      user: userId,
      project: data.project,
      task: task._id,
      action: 'task_created',
      description: `Created task: ${task.title}`,
    });

    return task.populate([
      { path: 'project', select: 'name' },
      { path: 'assignedTo', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email avatar' },
    ]);
  }

  async getAllTasks(userId: string, userRole: string, filters: any = {}) {
    // Build query based on user role
    let projectIds: any[] = [];

    if (isSuperAdminRole(userRole)) {
      const projects = await Project.find({});
      projectIds = projects.map((p) => p._id);
    } else {
      const projects = await Project.find({
        $or: [{ owner: userId }, { members: userId }],
      });
      projectIds = projects.map((p) => p._id);
    }

    const query: any = { project: { $in: projectIds } };

    // Apply filters
    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.priority) {
      query.priority = filters.priority;
    }

    if (filters.assignedTo) {
      query.assignedTo = filters.assignedTo;
    }

    if (filters.project) {
      const hasAccess = projectIds.some(
        (id) => id.toString() === filters.project.toString()
      );
      if (!hasAccess) {
        return [];
      }
      query.project = filters.project;
    }

    // For members, only show their assigned tasks when viewing "My Tasks"
    if (userRole === 'member' && filters.myTasks) {
      query.assignedTo = userId;
    }

    const tasks = await Task.find(query)
      .populate('project', 'name status')
      .populate('assignedTo', 'name email avatar role')
      .populate('createdBy', 'name email avatar')
      .sort(filters.sortBy || { createdAt: -1 });

    return tasks;
  }

  async getTaskById(taskId: string, userId: string, userRole: string) {
    const task = await Task.findById(taskId)
      .populate('project', 'name owner members')
      .populate('assignedTo', 'name email avatar role')
      .populate('createdBy', 'name email avatar');

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    // Check authorization
    const project = task.project as any;
    const isMember = project.members.some((m: any) => m.toString() === userId);
    const isOwner = project.owner.toString() === userId;

    if (!isOwner && !isMember) {
      throw new AppError('Access denied', 403);
    }

    return task;
  }

  async updateTask(
    taskId: string,
    userId: string,
    userRole: string,
    data: UpdateTaskInput
  ) {
    const task = await Task.findById(taskId).populate('project', 'owner members');

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    // Check authorization
    const project = task.project as any;
    const isMember = project.members.some((m: any) => m.toString() === userId);
    const isOwner = project.owner.toString() === userId;
    const isAssignee = task.assignedTo?.toString() === userId;

    if (!isOwner && !isMember && !isAssignee && !isSuperAdminRole(userRole)) {
      throw new AppError('Access denied', 403);
    }

    // Regular project members (non-owner, non-project-admin, non-super-admin) can only update status and description
    if (!canAdminProject(project, userId, userRole)) {
      const allowedFields = ['status', 'description'];
      const attemptedFields = Object.keys(data);
      const hasUnallowedFields = attemptedFields.some(
        (field) => !allowedFields.includes(field)
      );

      if (hasUnallowedFields) {
        throw new AppError('Project members can only update status and description', 403);
      }
    }

    const oldStatus = task.status;
    const updatePayload: any = { ...data };
    if (updatePayload.assignedTo === '' || updatePayload.assignedTo === null) {
      task.assignedTo = undefined;
      delete updatePayload.assignedTo;
    }
    Object.assign(task, updatePayload);
    await task.save();

    // Log activity if status changed
    if (data.status && data.status !== oldStatus) {
      await Activity.create({
        user: userId,
        project: project._id,
        task: task._id,
        action: 'task_status_changed',
        description: `Changed task "${task.title}" status from ${oldStatus} to ${data.status}`,
      });
    } else {
      await Activity.create({
        user: userId,
        project: project._id,
        task: task._id,
        action: 'task_updated',
        description: `Updated task: ${task.title}`,
      });
    }

    return task.populate([
      { path: 'project', select: 'name' },
      { path: 'assignedTo', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email avatar' },
    ]);
  }

  async deleteTask(taskId: string, userId: string, userRole: string) {
    const task = await Task.findById(taskId).populate('project', 'owner members');

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    // Check authorization - owner, project admin, super admin, or task creator can delete
    const project = task.project as any;
    const isCreator = task.createdBy.toString() === userId;

    if (!isCreator && !canAdminProject(project, userId, userRole)) {
      throw new AppError('Only project admin, owner, or task creator can delete', 403);
    }

    await Comment.deleteMany({ task: taskId });
    await task.deleteOne();

    await Activity.create({
      user: userId,
      project: project._id,
      action: 'task_deleted',
      description: `Deleted task: ${task.title}`,
    });

    return { message: 'Task deleted successfully' };
  }

  async getTasksByProject(projectId: string, userId: string, userRole: string) {
    // Verify user has access to project
    const project = await Project.findById(projectId);

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const isMember = project.members.some((m) => m.toString() === userId);
    const isOwner = project.owner.toString() === userId;

    if (!isOwner && !isMember && !isSuperAdminRole(userRole)) {
      throw new AppError('Access denied', 403);
    }

    const tasks = await Task.find({ project: projectId })
      .populate('assignedTo', 'name email avatar role')
      .populate('createdBy', 'name email avatar')
      .sort({ createdAt: -1 });

    return tasks;
  }
}
