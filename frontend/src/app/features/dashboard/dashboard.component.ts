import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardStats } from '../../models/dashboard.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 space-y-6">
      <!-- Greeting header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome back, {{ firstName() }}
          </h1>
          <p class="text-slate-500 text-sm mt-1">Here's what's happening across your projects today.</p>
        </div>
        <div class="flex items-center gap-2.5">
          <a
            routerLink="/kanban"
            class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-xs"
          >
            <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125z"/>
            </svg>
            Open Board
          </a>
          <a
            routerLink="/tasks"
            class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
          >
            View Tasks
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
            </svg>
          </a>
        </div>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          @for (i of [1,2,3,4]; track i) {
            <div class="bg-white rounded-2xl border border-slate-200/80 p-6 animate-pulse">
              <div class="h-4 w-24 bg-slate-200 rounded mb-3"></div>
              <div class="h-8 w-16 bg-slate-200 rounded"></div>
            </div>
          }
        </div>
      } @else if (error()) {
        <div class="bg-white rounded-2xl border border-rose-200 p-10 text-center">
          <p class="text-rose-600 font-medium mb-3">Couldn't load dashboard data</p>
          <button (click)="loadDashboard()" class="px-4 py-2 text-sm font-medium bg-indigo-600 text-white rounded-xl hover:bg-indigo-700">
            Retry
          </button>
        </div>
      } @else if (stats()) {
        <!-- KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <a routerLink="/projects" class="group bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5 transition-all">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Projects</p>
                <p class="text-3xl font-bold text-slate-900 mt-2">{{ stats()!.stats.totalProjects }}</p>
              </div>
              <div class="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"/>
                </svg>
              </div>
            </div>
            <p class="text-xs text-slate-500 mt-3 flex items-center gap-1">
              View all projects
              <span class="group-hover:translate-x-0.5 transition-transform">→</span>
            </p>
          </a>

          <a routerLink="/tasks" class="group bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5 transition-all">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Tasks</p>
                <p class="text-3xl font-bold text-slate-900 mt-2">{{ stats()!.stats.totalTasks }}</p>
              </div>
              <div class="w-11 h-11 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z"/>
                </svg>
              </div>
            </div>
            <p class="text-xs text-slate-500 mt-3">{{ stats()!.stats.inProgressTasks }} currently in progress</p>
          </a>

          <div class="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Completed</p>
                <p class="text-3xl font-bold text-emerald-600 mt-2">{{ stats()!.stats.completedTasks }}</p>
              </div>
              <div class="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
            <p class="text-xs text-slate-500 mt-3">
              {{ getPercentage(stats()!.stats.completedTasks, stats()!.stats.totalTasks) }}% completion rate
            </p>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Overdue</p>
                <p class="text-3xl font-bold mt-2" [class]="stats()!.stats.overdueTasks > 0 ? 'text-rose-600' : 'text-slate-900'">
                  {{ stats()!.stats.overdueTasks }}
                </p>
              </div>
              <div class="w-11 h-11 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
            </div>
            <p class="text-xs text-slate-500 mt-3">
              {{ stats()!.stats.overdueTasks > 0 ? 'Needs attention' : 'All caught up!' }}
            </p>
          </div>
        </div>

        <!-- Distribution Row -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div class="flex items-center justify-between mb-5">
              <h3 class="text-base font-semibold text-slate-900">Tasks by Status</h3>
              <span class="text-xs font-medium text-slate-500">{{ stats()!.stats.totalTasks }} total</span>
            </div>
            <div class="space-y-4">
              @for (item of getStatusBars(); track item.label) {
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <span class="text-sm font-medium text-slate-600 flex items-center gap-2">
                      <span [class]="item.dotClass" class="w-2 h-2 rounded-full"></span>
                      {{ item.label }}
                    </span>
                    <span class="text-sm font-semibold text-slate-900">{{ item.count }} <span class="text-xs font-normal text-slate-400">({{ item.pct }}%)</span></span>
                  </div>
                  <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div [class]="item.barClass" class="h-full rounded-full transition-all duration-500" [style.width.%]="item.pct"></div>
                  </div>
                </div>
              }
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div class="flex items-center justify-between mb-5">
              <h3 class="text-base font-semibold text-slate-900">Tasks by Priority</h3>
              <span class="text-xs font-medium text-slate-500">Breakdown</span>
            </div>
            <div class="space-y-4">
              @for (item of getPriorityBars(); track item.label) {
                <div>
                  <div class="flex items-center justify-between mb-1.5">
                    <span class="text-sm font-medium text-slate-600 flex items-center gap-2">
                      <span [class]="item.dotClass" class="w-2 h-2 rounded-full"></span>
                      {{ item.label }}
                    </span>
                    <span class="text-sm font-semibold text-slate-900">{{ item.count }} <span class="text-xs font-normal text-slate-400">({{ item.pct }}%)</span></span>
                  </div>
                  <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div [class]="item.barClass" class="h-full rounded-full transition-all duration-500" [style.width.%]="item.pct"></div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- Project Progress -->
        @if (stats()!.projectStats && stats()!.projectStats.length > 0) {
          <div class="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div class="flex items-center justify-between mb-5">
              <h3 class="text-base font-semibold text-slate-900">Project Progress</h3>
              <a routerLink="/projects" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700">See all →</a>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              @for (proj of stats()!.projectStats; track proj.id) {
                <a
                  [routerLink]="['/projects', proj.id]"
                  class="p-4 rounded-xl bg-slate-50/80 border border-slate-200/60 hover:bg-white hover:border-indigo-200 hover:shadow-sm transition-all"
                >
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <p class="text-sm font-semibold text-slate-900 truncate">{{ proj.name }}</p>
                    <span class="text-xs font-bold text-indigo-600">{{ proj.progress }}%</span>
                  </div>
                  <div class="w-full bg-slate-200/80 rounded-full h-2 overflow-hidden">
                    <div class="bg-indigo-600 h-full rounded-full transition-all duration-500" [style.width.%]="proj.progress"></div>
                  </div>
                  <p class="text-[11px] text-slate-500 mt-2">{{ proj.completed }} of {{ proj.total }} tasks done</p>
                </a>
              }
            </div>
          </div>
        }

        <!-- Activity & Deadlines -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-white rounded-2xl border border-slate-200/80 p-6">
            <h3 class="text-base font-semibold text-slate-900 mb-5">Recent Activity</h3>
            @if (stats()!.recentActivity.length > 0) {
              <div class="space-y-4">
                @for (activity of stats()!.recentActivity.slice(0, 6); track activity._id) {
                  <div class="flex gap-3.5 items-start">
                    <div class="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-xs font-semibold text-indigo-600">
                      {{ activity.user?.name?.charAt(0)?.toUpperCase() || '?' }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm text-slate-800 leading-snug">{{ activity.description }}</p>
                      <p class="text-xs text-slate-400 mt-1">
                        {{ activity.user?.name || 'Someone' }} · {{ activity.createdAt | date: 'short' }}
                      </p>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="text-center py-8 text-sm text-slate-500">No recent activity yet.</div>
            }
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div class="flex items-center justify-between mb-5">
              <h3 class="text-base font-semibold text-slate-900">Upcoming Deadlines</h3>
              <a routerLink="/tasks" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700">All tasks →</a>
            </div>
            @if (stats()!.upcomingDeadlines.length > 0) {
              <div class="space-y-2.5">
                @for (task of stats()!.upcomingDeadlines; track task._id) {
                  <a
                    routerLink="/tasks"
                    class="flex items-center justify-between gap-3 p-3.5 bg-slate-50/80 hover:bg-indigo-50/50 border border-transparent hover:border-indigo-100 rounded-xl transition-all"
                  >
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium text-slate-900 truncate">{{ task.title }}</p>
                      <p class="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"/>
                        </svg>
                        Due {{ task.dueDate | date: 'MMM d, y' }}
                      </p>
                    </div>
                    <span [class]="getPriorityClass(task.priority)" class="text-[11px] font-semibold capitalize px-2.5 py-1 rounded-full shrink-0">
                      {{ task.priority }}
                    </span>
                  </a>
                }
              </div>
            } @else {
              <div class="text-center py-8 text-sm text-slate-500">No upcoming deadlines.</div>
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
  error = signal(false);

  firstName(): string {
    return this.currentUser()?.name?.split(' ')[0] || 'there';
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.error.set(false);
    this.dashboardService.getStats().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.stats.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }

  getPercentage(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  }

  getStatusBars() {
    const s = this.stats();
    if (!s) return [];
    const total = s.stats.totalTasks;
    return [
      { label: 'To Do', count: s.tasksByStatus.todo, pct: this.getPercentage(s.tasksByStatus.todo, total), dotClass: 'bg-slate-400', barClass: 'bg-slate-400' },
      { label: 'In Progress', count: s.tasksByStatus.inProgress, pct: this.getPercentage(s.tasksByStatus.inProgress, total), dotClass: 'bg-indigo-500', barClass: 'bg-indigo-500' },
      { label: 'In Review', count: s.tasksByStatus.review, pct: this.getPercentage(s.tasksByStatus.review, total), dotClass: 'bg-amber-500', barClass: 'bg-amber-500' },
      { label: 'Done', count: s.tasksByStatus.done, pct: this.getPercentage(s.tasksByStatus.done, total), dotClass: 'bg-emerald-500', barClass: 'bg-emerald-500' }
    ];
  }

  getPriorityBars() {
    const s = this.stats();
    if (!s) return [];
    const total = s.stats.totalTasks;
    return [
      { label: 'Urgent', count: s.tasksByPriority.urgent, pct: this.getPercentage(s.tasksByPriority.urgent, total), dotClass: 'bg-rose-500', barClass: 'bg-rose-500' },
      { label: 'High', count: s.tasksByPriority.high, pct: this.getPercentage(s.tasksByPriority.high, total), dotClass: 'bg-orange-500', barClass: 'bg-orange-500' },
      { label: 'Medium', count: s.tasksByPriority.medium, pct: this.getPercentage(s.tasksByPriority.medium, total), dotClass: 'bg-amber-500', barClass: 'bg-amber-500' },
      { label: 'Low', count: s.tasksByPriority.low, pct: this.getPercentage(s.tasksByPriority.low, total), dotClass: 'bg-emerald-500', barClass: 'bg-emerald-500' }
    ];
  }

  getPriorityClass(priority: string): string {
    const classes: Record<string, string> = {
      urgent: 'bg-rose-100 text-rose-700',
      high: 'bg-orange-100 text-orange-700',
      medium: 'bg-amber-100 text-amber-700',
      low: 'bg-emerald-100 text-emerald-700'
    };
    return classes[priority] || 'bg-slate-100 text-slate-700';
  }
}
