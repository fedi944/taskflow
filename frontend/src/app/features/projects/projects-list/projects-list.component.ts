import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Project } from '../../../models/project.model';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-gray-900">Projects</h1>
        @if (currentUser()?.role === 'admin') {
          <button
            (click)="openCreateModal()"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <span>+</span>
            <span>New Project</span>
          </button>
        }
      </div>

      @if (loading()) {
        <div class="text-center py-12">
          <p class="text-gray-600">Loading projects...</p>
        </div>
      } @else if (projects().length === 0) {
        <div class="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <p class="text-gray-600 mb-4">No projects yet</p>
          @if (currentUser()?.role === 'admin') {
            <button
              (click)="openCreateModal()"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Your First Project
            </button>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (project of projects(); track project._id) {
            <div class="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div class="flex items-start justify-between mb-4">
                <h3 class="text-lg font-semibold text-gray-900">{{ project.name }}</h3>
                <span [class]="getStatusClass(project.status)" class="text-xs font-medium px-2 py-1 rounded">
                  {{ project.status }}
                </span>
              </div>
              
              <p class="text-sm text-gray-600 mb-4 line-clamp-2">{{ project.description }}</p>
              
              <div class="space-y-3">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-gray-600">Progress</span>
                  <span class="font-medium text-gray-900">{{ project.stats?.progress || 0 }}%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    class="bg-blue-600 h-2 rounded-full transition-all" 
                    [style.width.%]="project.stats?.progress || 0"
                  ></div>
                </div>
                
                <div class="flex items-center justify-between text-sm pt-2">
                  <span class="text-gray-600">Tasks</span>
                  <span class="text-gray-900">
                    {{ project.stats?.completedTasks || 0 }} / {{ project.stats?.totalTasks || 0 }}
                  </span>
                </div>
                
                <div class="flex items-center gap-2 pt-2">
                  <span class="text-sm text-gray-600">Team:</span>
                  <div class="flex -space-x-2">
                    @for (member of project.members.slice(0, 3); track member.id) {
                      <div 
                        class="w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white"
                        [title]="member.name"
                      >
                        {{ getInitials(member.name) }}
                      </div>
                    }
                    @if (project.members.length > 3) {
                      <div class="w-7 h-7 bg-gray-300 rounded-full flex items-center justify-center text-gray-700 text-xs font-medium border-2 border-white">
                        +{{ project.members.length - 3 }}
                      </div>
                    }
                  </div>
                </div>
              </div>
              
              <div class="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2">
                <a
                  [routerLink]="['/projects', project._id]"
                  class="flex-1 px-3 py-2 text-sm text-center bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  View Details
                </a>
                @if (currentUser()?.role === 'admin' && project.owner.id === currentUser()?.id) {
                  <button
                    (click)="deleteProject(project)"
                    class="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Delete
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Create Project Modal -->
    @if (showCreateModal()) {
      <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div class="p-6 border-b border-gray-200">
            <h2 class="text-xl font-semibold text-gray-900">Create New Project</h2>
          </div>
          
          <form [formGroup]="projectForm" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
              <input
                type="text"
                formControlName="name"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter project name"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                formControlName="description"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter project description"
              ></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  formControlName="startDate"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                <input
                  type="date"
                  formControlName="deadline"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div class="flex gap-3 pt-4">
              <button
                type="button"
                (click)="closeCreateModal()"
                class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="projectForm.invalid || submitting()"
                class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {{ submitting() ? 'Creating...' : 'Create Project' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class ProjectsListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  currentUser = this.authService.currentUser;
  projects = signal<Project[]>([]);
  loading = signal(true);
  showCreateModal = signal(false);
  submitting = signal(false);

  projectForm: FormGroup;

  constructor() {
    this.projectForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.maxLength(1000)]],
      startDate: ['', Validators.required],
      deadline: ['', Validators.required],
      status: ['active']
    });
  }

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading.set(true);
    this.projectService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.projects.set(response.data);
        }
        this.loading.set(false);
      },
      error: (error) => {
        this.toastService.error('Failed to load projects');
        this.loading.set(false);
      }
    });
  }

  openCreateModal(): void {
    this.projectForm.reset({ status: 'active' });
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
  }

  onSubmit(): void {
    if (this.projectForm.invalid) return;

    this.submitting.set(true);
    this.projectService.create(this.projectForm.value).subscribe({
      next: (response) => {
        this.submitting.set(false);
        this.toastService.success('Project created successfully!');
        this.closeCreateModal();
        this.loadProjects();
      },
      error: (error) => {
        this.submitting.set(false);
        this.toastService.error(error.error?.error || 'Failed to create project');
      }
    });
  }

  deleteProject(project: Project): void {
    if (!confirm(`Are you sure you want to delete "${project.name}"?`)) return;

    this.projectService.delete(project._id).subscribe({
      next: () => {
        this.toastService.success('Project deleted successfully');
        this.loadProjects();
      },
      error: (error) => {
        this.toastService.error(error.error?.error || 'Failed to delete project');
      }
    });
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      active: 'bg-green-100 text-green-700',
      completed: 'bg-blue-100 text-blue-700',
      'on-hold': 'bg-yellow-100 text-yellow-700',
      archived: 'bg-gray-100 text-gray-700'
    };
    return classes[status] || 'bg-gray-100 text-gray-700';
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
