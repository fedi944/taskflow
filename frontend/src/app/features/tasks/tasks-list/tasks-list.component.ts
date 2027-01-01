import { Component, inject, OnInit, signal } from '@angular/core';
import { TaskService } from '../../../core/services/task.service';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Task, TaskStatus, TaskPriority } from '../../../models/task.model';
import { Project } from '../../../models/project.model';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-tasks-list',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-gray-900">My Tasks</h1>
        <button
          (click)="openCreateModal()"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <span>+</span>
          <span>New Task</span>
        </button>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-lg border border-gray-200 p-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <select (change)="onFilterChange('status', $event)" class="px-3 py-2 border border-gray-300 rounded-lg">
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </select>

          <select (change)="onFilterChange('priority', $event)" class="px-3 py-2 border border-gray-300 rounded-lg">
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>

          <select (change)="onFilterChange('project', $event)" class="px-3 py-2 border border-gray-300 rounded-lg">
            <option value="">All Projects</option>
            @for (project of projects(); track project._id) {
              <option [value]="project._id">{{ project.name }}</option>
            }
          </select>

          <button (click)="clearFilters()" class="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Clear Filters
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="text-center py-12">
          <p class="text-gray-600">Loading tasks...</p>
        </div>
      } @else if (tasks().length === 0) {
        <div class="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p class="text-gray-600 mb-4">No tasks found</p>
        </div>
      } @else {
        <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              @for (task of tasks(); track task._id) {
                <tr class="hover:bg-gray-50">
                  <td class="px-6 py-4">
                    <div class="text-sm font-medium text-gray-900">{{ task.title }}</div>
                    <div class="text-sm text-gray-500 truncate max-w-xs">{{ task.description }}</div>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900">
                    {{ getProjectName(task.project) }}
                  </td>
                  <td class="px-6 py-4">
                    <span [class]="getPriorityClass(task.priority)" class="px-2 py-1 text-xs font-medium rounded">
                      {{ task.priority }}
                    </span>
                  </td>
                  <td class="px-6 py-4">
                    <span [class]="getStatusClass(task.status)" class="px-2 py-1 text-xs font-medium rounded">
                      {{ task.status }}
                    </span>
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900">
                    {{ task.dueDate | date }}
                  </td>
                  <td class="px-6 py-4 text-sm">
                    <button (click)="editTask(task)" class="text-blue-600 hover:text-blue-800 mr-3">Edit</button>
                    <button (click)="deleteTask(task)" class="text-red-600 hover:text-red-800">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Create/Edit Modal -->
    @if (showModal()) {
      <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div class="p-6 border-b">
            <h2 class="text-xl font-semibold text-gray-900">{{ editingTask() ? 'Edit Task' : 'Create Task' }}</h2>
          </div>
          
          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input type="text" formControlName="title" class="w-full px-3 py-2 border rounded-lg" />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea formControlName="description" rows="3" class="w-full px-3 py-2 border rounded-lg"></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Project</label>
                <select formControlName="project" class="w-full px-3 py-2 border rounded-lg">
                  <option value="">Select project</option>
                  @for (project of projects(); track project._id) {
                    <option [value]="project._id">{{ project.name }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select formControlName="priority" class="w-full px-3 py-2 border rounded-lg">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select formControlName="status" class="w-full px-3 py-2 border rounded-lg">
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input type="date" formControlName="dueDate" class="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>

            <div class="flex gap-3 pt-4">
              <button type="button" (click)="closeModal()" class="flex-1 px-4 py-2 border text-gray-700 rounded-lg hover:bg-gray-50">
                Cancel
              </button>
              <button type="submit" [disabled]="taskForm.invalid || submitting()" class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {{ submitting() ? 'Saving...' : (editingTask() ? 'Update' : 'Create') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class TasksListComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  tasks = signal<Task[]>([]);
  projects = signal<Project[]>([]);
  loading = signal(true);
  showModal = signal(false);
  submitting = signal(false);
  editingTask = signal<Task | null>(null);

  filters: any = { status: '', priority: '', project: '', myTasks: true };
  taskForm: FormGroup;

  constructor() {
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      project: ['', Validators.required],
      priority: ['medium'],
      status: ['todo'],
      dueDate: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadTasks();
  }

  loadProjects(): void {
    this.projectService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.projects.set(response.data);
        }
      }
    });
  }

  loadTasks(): void {
    this.loading.set(true);
    this.taskService.getAll(this.filters).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.tasks.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onFilterChange(key: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    (this.filters as any)[key] = value;
    this.loadTasks();
  }

  clearFilters(): void {
    this.filters = { status: '', priority: '', project: '', myTasks: true };
    this.loadTasks();
  }

  openCreateModal(): void {
    this.editingTask.set(null);
    this.taskForm.reset({ priority: 'medium', status: 'todo' });
    this.showModal.set(true);
  }

  editTask(task: Task): void {
    this.editingTask.set(task);
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      project: typeof task.project === 'string' ? task.project : task.project._id,
      priority: task.priority,
      status: task.status,
      dueDate: new Date(task.dueDate).toISOString().split('T')[0]
    });
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingTask.set(null);
  }

  onSubmit(): void {
    if (this.taskForm.invalid) return;

    this.submitting.set(true);
    const task = this.editingTask();
    const request = task
      ? this.taskService.update(task._id, this.taskForm.value)
      : this.taskService.create(this.taskForm.value);

    request.subscribe({
      next: () => {
        this.submitting.set(false);
        this.toastService.success(task ? 'Task updated' : 'Task created');
        this.closeModal();
        this.loadTasks();
      },
      error: (error) => {
        this.submitting.set(false);
        this.toastService.error(error.error?.error || 'Operation failed');
      }
    });
  }

  deleteTask(task: Task): void {
    if (!confirm(`Delete "${task.title}"?`)) return;

    this.taskService.delete(task._id).subscribe({
      next: () => {
        this.toastService.success('Task deleted');
        this.loadTasks();
      },
      error: (error) => this.toastService.error(error.error?.error || 'Delete failed')
    });
  }

  getProjectName(project: any): string {
    return typeof project === 'string' ? project : project?.name || '';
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

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      todo: 'bg-gray-100 text-gray-700',
      'in-progress': 'bg-blue-100 text-blue-700',
      review: 'bg-yellow-100 text-yellow-700',
      done: 'bg-green-100 text-green-700'
    };
    return map[status] || 'bg-gray-100 text-gray-700';
  }
}
