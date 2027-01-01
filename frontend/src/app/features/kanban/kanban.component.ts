import { Component, inject, OnInit, signal } from '@angular/core';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { TaskService } from '../../core/services/task.service';
import { ProjectService } from '../../core/services/project.service';
import { ToastService } from '../../core/services/toast.service';
import { Task, TaskStatus } from '../../models/task.model';
import { Project } from '../../models/project.model';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [DragDropModule, DatePipe],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-gray-900">Kanban Board</h1>
        <select (change)="onProjectChange($event)" class="px-4 py-2 border border-gray-300 rounded-lg">
          <option value="">All Projects</option>
          @for (project of projects(); track project._id) {
            <option [value]="project._id">{{ project.name }}</option>
          }
        </select>
      </div>

      @if (loading()) {
        <div class="text-center py-12">
          <p class="text-gray-600">Loading board...</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 h-[calc(100vh-200px)]">
          @for (column of columns; track column.id) {
            <div class="bg-gray-50 rounded-lg p-4 flex flex-col">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-semibold text-gray-900 flex items-center gap-2">
                  <span [class]="column.color" class="w-3 h-3 rounded-full"></span>
                  {{ column.title }}
                  <span class="text-sm text-gray-500">({{ getTasksByStatus(column.id).length }})</span>
                </h3>
              </div>

              <div
                cdkDropList
                [id]="column.id"
                [cdkDropListData]="getTasksByStatus(column.id)"
                [cdkDropListConnectedTo]="getConnectedLists()"
                (cdkDropListDropped)="onDrop($event)"
                class="flex-1 space-y-3 overflow-y-auto"
              >
                @for (task of getTasksByStatus(column.id); track task._id) {
                  <div
                    cdkDrag
                    class="bg-white rounded-lg border border-gray-200 p-4 cursor-move hover:shadow-md transition-shadow"
                  >
                    <h4 class="font-medium text-gray-900 mb-2">{{ task.title }}</h4>
                    <p class="text-sm text-gray-600 mb-3 line-clamp-2">{{ task.description }}</p>
                    
                    <div class="flex items-center justify-between">
                      <span [class]="getPriorityClass(task.priority)" class="text-xs font-medium px-2 py-1 rounded">
                        {{ task.priority }}
                      </span>
                      @if (task.assignedTo) {
                        <div 
                          class="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium"
                          [title]="task.assignedTo.name"
                        >
                          {{ getInitials(task.assignedTo.name) }}
                        </div>
                      }
                    </div>
                    
                    <div class="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                      Due: {{ task.dueDate | date: 'MMM d' }}
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class KanbanComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private toastService = inject(ToastService);

  tasks = signal<Task[]>([]);
  projects = signal<Project[]>([]);
  loading = signal(true);
  selectedProject = signal<string>('');

  columns = [
    { id: 'todo', title: 'To Do', color: 'bg-gray-500' },
    { id: 'in-progress', title: 'In Progress', color: 'bg-blue-500' },
    { id: 'review', title: 'In Review', color: 'bg-yellow-500' },
    { id: 'done', title: 'Done', color: 'bg-green-500' }
  ];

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
    const filters = this.selectedProject() ? { project: this.selectedProject() } : {};
    
    this.taskService.getAll(filters).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.tasks.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  onProjectChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedProject.set(value);
    this.loadTasks();
  }

  getTasksByStatus(status: string): Task[] {
    return this.tasks().filter(task => task.status === status);
  }

  getConnectedLists(): string[] {
    return this.columns.map(col => col.id);
  }

  onDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      const task = event.previousContainer.data[event.previousIndex];
      const newStatus = event.container.id as TaskStatus;

      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      // Update task status on the server
      this.taskService.updateStatus(task._id, newStatus).subscribe({
        next: () => {
          this.toastService.success(`Task moved to ${newStatus}`);
          // Update local state
          task.status = newStatus;
        },
        error: (error) => {
          this.toastService.error('Failed to update task status');
          // Revert the move
          this.loadTasks();
        }
      });
    }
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

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
