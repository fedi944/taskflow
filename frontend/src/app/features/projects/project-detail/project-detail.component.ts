import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { Project } from '../../../models/project.model';
import { Task } from '../../../models/task.model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="p-6 space-y-6">
      @if (loading()) {
        <p class="text-gray-600">Loading project...</p>
      } @else if (project()) {
        <div>
          <div class="flex items-center justify-between mb-4">
            <div>
              <h1 class="text-2xl font-bold text-gray-900">{{ project()!.name }}</h1>
              <p class="text-gray-600 mt-1">{{ project()!.description }}</p>
            </div>
            <span [class]="getStatusClass(project()!.status)" class="px-3 py-1 rounded text-sm font-medium">
              {{ project()!.status }}
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-white rounded-lg border p-4">
              <p class="text-sm text-gray-600">Total Tasks</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">{{ project()!.stats?.totalTasks || 0 }}</p>
            </div>
            <div class="bg-white rounded-lg border p-4">
              <p class="text-sm text-gray-600">Completed</p>
              <p class="text-2xl font-bold text-green-600 mt-1">{{ project()!.stats?.completedTasks || 0 }}</p>
            </div>
            <div class="bg-white rounded-lg border p-4">
              <p class="text-sm text-gray-600">In Progress</p>
              <p class="text-2xl font-bold text-blue-600 mt-1">{{ project()!.stats?.inProgressTasks || 0 }}</p>
            </div>
            <div class="bg-white rounded-lg border p-4">
              <p class="text-sm text-gray-600">Progress</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">{{ project()!.stats?.progress || 0 }}%</p>
            </div>
          </div>

          <div class="bg-white rounded-lg border p-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-4">Project Tasks</h2>
            @if (tasks().length === 0) {
              <p class="text-gray-600 text-center py-8">No tasks in this project</p>
            } @else {
              <div class="space-y-2">
                @for (task of tasks(); track task._id) {
                  <div class="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                    <div class="flex-1">
                      <p class="font-medium text-gray-900">{{ task.title }}</p>
                      <p class="text-sm text-gray-600">Due: {{ task.dueDate | date }}</p>
                    </div>
                    <div class="flex items-center gap-2">
                      <span [class]="getStatusBadgeClass(task.status)" class="text-xs px-2 py-1 rounded">
                        {{ task.status }}
                      </span>
                      <span [class]="getPriorityClass(task.priority)" class="text-xs px-2 py-1 rounded">
                        {{ task.priority }}
                      </span>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);

  project = signal<Project | null>(null);
  tasks = signal<Task[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProject(id);
      this.loadTasks(id);
    }
  }

  loadProject(id: string): void {
    this.projectService.getById(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.project.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  loadTasks(projectId: string): void {
    this.taskService.getByProject(projectId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.tasks.set(response.data);
        }
      }
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      active: 'bg-green-100 text-green-700',
      completed: 'bg-blue-100 text-blue-700',
      'on-hold': 'bg-yellow-100 text-yellow-700',
      archived: 'bg-gray-100 text-gray-700'
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  }

  getStatusBadgeClass(status: string): string {
    const map: Record<string, string> = {
      todo: 'bg-gray-100 text-gray-700',
      'in-progress': 'bg-blue-100 text-blue-700',
      review: 'bg-yellow-100 text-yellow-700',
      done: 'bg-green-100 text-green-700'
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  }

  getPriorityClass(priority: string): string {
    const map: Record<string, string> = {
      low: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      high: 'bg-orange-100 text-orange-700',
      urgent: 'bg-red-100 text-red-700'
    };
    return map[priority] || 'bg-gray-100 text-gray-700';
  }
}
