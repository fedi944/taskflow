import mongoose from 'mongoose';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Activity } from '../models/Activity';
import { AppError } from '../middleware/errorHandler';
import { isSuperAdminRole } from '../utils/permissions';

export interface AddMemberInput {
  name: string;
  email: string;
  password: string;
  role?: 'super_admin' | 'admin' | 'member';
  projectIds?: string[];
}

export class TeamService {
  async getAllUsers() {
    const users = await User.find().select('-password').sort({ name: 1 });
    const projects = await Project.find().select('name status members owner inviteCode');

    // Get task counts and project memberships for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const [assignedTasks, completedTasks] = await Promise.all([
          Task.countDocuments({
            assignedTo: user._id,
            status: { $ne: 'done' },
          }),
          Task.countDocuments({
            assignedTo: user._id,
            status: 'done',
          }),
        ]);

        const userIdStr = user._id.toString();
        const userProjects = projects
          .filter(
            (p) =>
              p.owner.toString() === userIdStr ||
              p.members.some((m) => m.toString() === userIdStr)
          )
          .map((p) => ({
            _id: p._id.toString(),
            name: p.name,
            status: p.status,
          }));

        return {
          ...user.toObject(),
          projects: userProjects,
          stats: {
            assignedTasks,
            completedTasks,
          },
        };
      })
    );

    return usersWithStats;
  }

  async addMember(adminId: string, adminRole: string, data: AddMemberInput) {
    if (!isSuperAdminRole(adminRole)) {
      throw new AppError('Only super admins can add workspace members', 403);
    }

    const email = data.email.trim().toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError('A user with this email already exists', 400);
    }

    if (!data.name?.trim()) {
      throw new AppError('Name is required', 400);
    }

    if (!data.password || data.password.length < 6) {
      throw new AppError('Temporary password must be at least 6 characters', 400);
    }

    const user = await User.create({
      name: data.name.trim(),
      email,
      password: data.password,
      role: data.role || 'member',
    });

    if (data.projectIds && data.projectIds.length > 0) {
      await Project.updateMany(
        { _id: { $in: data.projectIds } },
        { $addToSet: { members: user._id } }
      );
    }

    return {
      ...user.toObject(),
      projects: [],
      stats: { assignedTasks: 0, completedTasks: 0 },
    };
  }

  async updateMemberRole(
    targetUserId: string,
    adminId: string,
    adminRole: string,
    role: 'super_admin' | 'admin' | 'member'
  ) {
    if (!isSuperAdminRole(adminRole)) {
      throw new AppError('Only super admins can change global roles', 403);
    }

    if (role !== 'super_admin' && role !== 'admin' && role !== 'member') {
      throw new AppError('Invalid role', 400);
    }

    if (targetUserId === adminId && !isSuperAdminRole(role)) {
      throw new AppError('You cannot demote yourself', 400);
    }

    const user = await User.findByIdAndUpdate(
      targetUserId,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user.toObject();
  }

  async removeMember(targetUserId: string, adminId: string, adminRole: string) {
    if (!isSuperAdminRole(adminRole)) {
      throw new AppError('Only super admins can remove team members', 403);
    }

    if (targetUserId === adminId) {
      throw new AppError('You cannot remove your own account', 400);
    }

    const user = await User.findById(targetUserId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Remove user from all project member lists
    await Project.updateMany(
      { members: targetUserId },
      { $pull: { members: targetUserId } }
    );

    // Unassign their tasks
    await Task.updateMany(
      { assignedTo: targetUserId },
      { $unset: { assignedTo: 1 } }
    );

    await user.deleteOne();

    return { message: 'Team member removed successfully' };
  }

  async joinByCode(userId: string, code: string) {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      throw new AppError('Invite code is required', 400);
    }

    let project = await Project.findOne({ inviteCode: cleaned });

    // Also allow joining by raw MongoDB ObjectId if provided
    if (!project && mongoose.Types.ObjectId.isValid(code.trim())) {
      project = await Project.findById(code.trim());
    }

    if (!project) {
      throw new AppError('Invalid invite code. Please check and try again.', 404);
    }

    const alreadyMember =
      project.owner.toString() === userId ||
      project.members.some((m) => m.toString() === userId);

    if (alreadyMember) {
      throw new AppError('You are already a member of this project', 400);
    }

    project.members.push(new mongoose.Types.ObjectId(userId));
    await project.save();

    await Activity.create({
      user: userId,
      project: project._id,
      action: 'member_added',
      description: `Joined project: ${project.name}`,
    });

    return {
      projectId: project._id,
      projectName: project.name,
      message: `Successfully joined "${project.name}"`,
    };
  }

  async getProjectMembers(projectId: string, userId: string, userRole: string) {
    const project = await Project.findById(projectId).populate(
      'members owner',
      'name email role avatar'
    );

    if (!project) {
      throw new AppError('Project not found', 404);
    }

    const isMember = (project.members as any[]).some(
      (m: any) => m._id.toString() === userId
    );
    const isOwner = (project.owner as any)._id.toString() === userId;

    if (!isOwner && !isMember) {
      throw new AppError('Access denied', 403);
    }

    const membersWithStats = await Promise.all(
      (project.members as any[]).map(async (member: any) => {
        const [assignedTasks, completedTasks] = await Promise.all([
          Task.countDocuments({
            project: projectId,
            assignedTo: member._id,
            status: { $ne: 'done' },
          }),
          Task.countDocuments({
            project: projectId,
            assignedTo: member._id,
            status: 'done',
          }),
        ]);

        return {
          ...member.toObject(),
          stats: {
            assignedTasks,
            completedTasks,
          },
        };
      })
    );

    return membersWithStats;
  }
}
