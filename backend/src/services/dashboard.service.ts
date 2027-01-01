import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Activity } from '../models/Activity';
import { isSuperAdminRole } from '../utils/permissions';

export class DashboardService {
  async getDashboardStats(userId: string, userRole: string) {
    // Get projects based on role
    const projectQuery = isSuperAdminRole(userRole)
      ? {}
      : { $or: [{ owner: userId }, { members: userId }] };

    const projects = await Project.find(projectQuery);
    const projectIds = projects.map((p) => p._id);

    // Get tasks
    const taskQuery: any = { project: { $in: projectIds } };
    
    // For members, also get their assigned tasks
    if (userRole === 'member') {
      const assignedTasks = await Task.find({ assignedTo: userId });
      const assignedProjectIds = assignedTasks.map((t) => t.project);
      const allProjectIds = [...new Set([...projectIds, ...assignedProjectIds])];
      taskQuery.project = { $in: allProjectIds };
    }

    const [
      totalProjects,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
    ] = await Promise.all([
      Project.countDocuments(projectQuery),
      Task.countDocuments(taskQuery),
      Task.countDocuments({ ...taskQuery, status: 'done' }),
      Task.countDocuments({ ...taskQuery, status: 'todo' }),
      Task.countDocuments({ ...taskQuery, status: 'in-progress' }),
      Task.countDocuments({
        ...taskQuery,
        status: { $ne: 'done' },
        dueDate: { $lt: new Date() },
      }),
    ]);

    // Get recent activity
    const activityQuery = isSuperAdminRole(userRole)
      ? {}
      : { project: { $in: projectIds } };

    const recentActivity = await Activity.find(activityQuery)
      .populate('user', 'name email avatar')
      .populate('project', 'name')
      .populate('task', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    // Get upcoming deadlines
    const upcomingDeadlines = await Task.find({
      ...taskQuery,
      status: { $ne: 'done' },
      dueDate: { $gte: new Date() },
    })
      .populate('project', 'name')
      .populate('assignedTo', 'name email avatar')
      .sort({ dueDate: 1 })
      .limit(5);

    // Get task distribution by status
    const tasksByStatus = {
      todo: pendingTasks,
      inProgress: inProgressTasks,
      review: await Task.countDocuments({ ...taskQuery, status: 'review' }),
      done: completedTasks,
    };

    // Get task distribution by priority
    const tasksByPriority = {
      low: await Task.countDocuments({ ...taskQuery, priority: 'low' }),
      medium: await Task.countDocuments({ ...taskQuery, priority: 'medium' }),
      high: await Task.countDocuments({ ...taskQuery, priority: 'high' }),
      urgent: await Task.countDocuments({ ...taskQuery, priority: 'urgent' }),
    };

    // Get project completion rates
    const projectStats = await Promise.all(
      projects.slice(0, 5).map(async (project) => {
        const total = await Task.countDocuments({ project: project._id });
        const completed = await Task.countDocuments({
          project: project._id,
          status: 'done',
        });
        return {
          id: project._id,
          name: project.name,
          total,
          completed,
          progress: total > 0 ? Math.round((completed / total) * 100) : 0,
        };
      })
    );

    return {
      stats: {
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
      },
      tasksByStatus,
      tasksByPriority,
      recentActivity,
      upcomingDeadlines,
      projectStats,
    };
  }
}
