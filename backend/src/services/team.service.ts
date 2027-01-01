import { User } from '../models/User';
import { Project } from '../models/Project';
import { Task } from '../models/Task';

export class TeamService {
  async getAllUsers() {
    const users = await User.find().select('-password').sort({ name: 1 });

    // Get task counts for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const assignedTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: { $ne: 'done' },
        });

        const completedTasks = await Task.countDocuments({
          assignedTo: user._id,
          status: 'done',
        });

        return {
          ...user.toObject(),
          stats: {
            assignedTasks,
            completedTasks,
          },
        };
      })
    );

    return usersWithStats;
  }

  async getProjectMembers(projectId: string, userId: string, userRole: string) {
    const project = await Project.findById(projectId).populate(
      'members owner',
      'name email role avatar'
    );

    if (!project) {
      throw new Error('Project not found');
    }

    // Check if user has access to this project
    const isMember = (project.members as any[]).some(
      (m: any) => m._id.toString() === userId
    );
    const isOwner = (project.owner as any)._id.toString() === userId;

    if (!isOwner && !isMember) {
      throw new Error('Access denied');
    }

    // Get task counts for each member
    const membersWithStats = await Promise.all(
      (project.members as any[]).map(async (member: any) => {
        const assignedTasks = await Task.countDocuments({
          project: projectId,
          assignedTo: member._id,
          status: { $ne: 'done' },
        });

        const completedTasks = await Task.countDocuments({
          project: projectId,
          assignedTo: member._id,
          status: 'done',
        });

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
