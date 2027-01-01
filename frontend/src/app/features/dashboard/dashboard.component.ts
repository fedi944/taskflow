import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardStats } from '../../models/dashboard.model';
import { AuthService } from '../../core/services/auth.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">
            Welcome back, {{ currentUser()?.name }}!
          </h1>
          <p class="text-gray-600 mt-1">Here's an overview of your projects and tasks</p>
        </div>
      </div>

      @if (loading()) {
        <div class="flex items-center justify-center py-12">
          <div class="text-gray-600">Loading dashboard...</div>
        </div>
      } @else if (stats()) {
        <!-- Stats Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Total Projects</p>
                <p class="text-3xl font-bold text-gray-900 mt-2">{{ stats()!.stats.totalProjects }}</p>
              </div>
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span class="text-2xl">📁</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Total Tasks</p>
                <p class="text-3xl font-bold text-gray-900 mt-2">{{ stats()!.stats.totalTasks }}</p>
              </div>
              <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span class="text-2xl">📋</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Completed</p>
                <p class="text-3xl font-bold text-green-600 mt-2">{{ stats()!.stats.completedTasks }}</p>
              </div>
              <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span class="text-2xl">✅</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Overdue</p>
                <p class="text-3xl font-bold text-red-600 mt-2">{{ stats()!.stats.overdueTasks }}</p>
              </div>
              <div class="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <span class="text-2xl">⚠️</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Charts Row -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Task Status Distribution -->
          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Tasks by Status</h3>
            <div class="space-y-3">
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-600">To Do</span>
                  <span class="text-sm font-medium text-gray-900">{{ stats()!.tasksByStatus.todo }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-gray-500 h-2 rounded-full" [style.width.%]="getPercentage(stats()!.tasksByStatus.todo, stats()!.stats.totalTasks)"></div>
                </div>
              </div>
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-600">In Progress</span>
                  <span class="text-sm font-medium text-gray-900">{{ stats()!.tasksByStatus.inProgress }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-blue-500 h-2 rounded-full" [style.width.%]="getPercentage(stats()!.tasksByStatus.inProgress, stats()!.stats.totalTasks)"></div>
                </div>
              </div>
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-600">In Review</span>
                  <span class="text-sm font-medium text-gray-900">{{ stats()!.tasksByStatus.review }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-yellow-500 h-2 rounded-full" [style.width.%]="getPercentage(stats()!.tasksByStatus.review, stats()!.stats.totalTasks)"></div>
                </div>
              </div>
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-600">Done</span>
                  <span class="text-sm font-medium text-gray-900">{{ stats()!.tasksByStatus.done }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-green-500 h-2 rounded-full" [style.width.%]="getPercentage(stats()!.tasksByStatus.done, stats()!.stats.totalTasks)"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Task Priority Distribution -->
          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Tasks by Priority</h3>
            <div class="space-y-3">
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-600">Urgent</span>
                  <span class="text-sm font-medium text-gray-900">{{ stats()!.tasksByPriority.urgent }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-red-500 h-2 rounded-full" [style.width.%]="getPercentage(stats()!.tasksByPriority.urgent, stats()!.stats.totalTasks)"></div>
                </div>
              </div>
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-600">High</span>
                  <span class="text-sm font-medium text-gray-900">{{ stats()!.tasksByPriority.high }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-orange-500 h-2 rounded-full" [style.width.%]="getPercentage(stats()!.tasksByPriority.high, stats()!.stats.totalTasks)"></div>
                </div>
              </div>
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-600">Medium</span>
                  <span class="text-sm font-medium text-gray-900">{{ stats()!.tasksByPriority.medium }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-yellow-500 h-2 rounded-full" [style.width.%]="getPercentage(stats()!.tasksByPriority.medium, stats()!.stats.totalTasks)"></div>
                </div>
              </div>
              <div>
                <div class="flex items-center justify-between mb-1">
                  <span class="text-sm text-gray-600">Low</span>
                  <span class="text-sm font-medium text-gray-900">{{ stats()!.tasksByPriority.low }}</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div class="bg-green-500 h-2 rounded-full" [style.width.%]="getPercentage(stats()!.tasksByPriority.low, stats()!.stats.totalTasks)"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Row -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Recent Activity -->
          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            @if (stats()!.recentActivity.length > 0) {
              <div class="space-y-4">
                @for (activity of stats()!.recentActivity.slice(0, 5); track activity._id) {
                  <div class="flex gap-3">
                    <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span class="text-sm font-medium text-blue-600">
                        {{ activity.user.name.charAt(0) }}
                      </span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm text-gray-900">{{ activity.description }}</p>
                      <p class="text-xs text-gray-500 mt-1">
                        {{ activity.createdAt | date: 'short' }}
                      </p>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <p class="text-sm text-gray-500">No recent activity</p>
            }
          </div>

          <!-- Upcoming Deadlines -->
          <div class="bg-white rounded-lg border border-gray-200 p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Upcoming Deadlines</h3>
            @if (stats()!.upcomingDeadlines.length > 0) {
              <div class="space-y-3">
                @for (task of stats()!.upcomingDeadlines; track task._id) {
                  <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium text-gray-900 truncate">{{ task.title }}</p>
                      <p class="text-xs text-gray-500 mt-1">
                        Due {{ task.dueDate | date: 'MMM d, y' }}
                      </p>
                    </div>
                    <span [class]="getPriorityClass(task.priority)" class="text-xs font-medium px-2 py-1 rounded">
                      {{ task.priority }}
                    </span>
                  </div>
                }
              </div>
            } @else {
              <p class="text-sm text-gray-500">No upcoming deadlines</p>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private authService = inject(AuthService);

  currentUser = this.authService.currentUser;
  stats = signal<DashboardStats | null>(null);
  loading = signal(true);

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.dashboardService.getStats().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.stats.set(response.data);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Failed to load dashboard:', error);
        this.loading.set(false);
      }
    });
  }

  getPercentage(value: number, total: number): number {
    return total > 0 ? (value / total) * 100 : 0;
  }

  getPriorityClass(priority: string): string {
    const classes: Record<string, string> = {
      urgent: 'bg-red-100 text-red-700',
      high: 'bg-orange-100 text-orange-700',
      medium: 'bg-yellow-100 text-yellow-700',
      low: 'bg-green-100 text-green-700'
    };
    return classes[priority] || 'bg-gray-100 text-gray-700';
  }
}
