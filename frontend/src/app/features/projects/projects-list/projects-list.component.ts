import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Project } from '../../../models/project.model';
import { isSuperAdminRole } from '../../../models/user.model';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, DatePipe],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Projects</h1>
          <p class="text-sm text-slate-500 mt-1">Manage and track all your team's projects.</p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/>
            </svg>
            <input
              type="text"
              [value]="searchQuery()"
              (input)="searchQuery.set($any($event.target).value)"
              placeholder="Search projects..."
              class="pl-9 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 w-52"
            />
          </div>

          <select
            [value]="statusFilter()"
            (change)="statusFilter.set($any($event.target).value)"
            class="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="on-hold">On Hold</option>
            <option value="archived">Archived</option>
          </select>

          <button
            (click)="openCreateModal()"
            class="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
            </svg>
            New Project
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (i of [1,2,3]; track i) {
            <div class="bg-white rounded-2xl border border-slate-200/80 p-6 animate-pulse h-60"></div>
          }
        </div>
      } @else if (filteredProjects().length === 0) {
        <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center">
          <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"/>
            </svg>
          </div>
          <p class="text-slate-800 font-semibold mb-1">
            {{ projects().length === 0 ? 'No projects yet' : 'No matching projects' }}
          </p>
          <p class="text-sm text-slate-500 mb-5">
            {{ projects().length === 0 ? 'Create your first project to organize tasks and collaborate.' : 'Try adjusting your search or status filter.' }}
          </p>
          @if (projects().length === 0) {
            <button
              (click)="openCreateModal()"
              class="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
            >
              Create Your First Project
            </button>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (project of filteredProjects(); track project._id) {
            <div class="group bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col hover:shadow-lg hover:shadow-slate-200/60 hover:border-indigo-200 transition-all">
              <div class="flex items-start justify-between gap-3 mb-3">
                <a [routerLink]="['/projects', project._id]" class="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                  {{ project.name }}
                </a>
                <span [class]="getStatusClass(project.status)" class="text-[11px] font-semibold capitalize px-2.5 py-0.5 rounded-full shrink-0">
                  {{ project.status }}
                </span>
              </div>

              <p class="text-sm text-slate-500 mb-5 line-clamp-2 min-h-[40px]">{{ project.description }}</p>

              <div class="space-y-3 mt-auto">
                <div>
                  <div class="flex items-center justify-between text-xs mb-1.5">
                    <span class="font-medium text-slate-500">Progress</span>
                    <span class="font-bold text-slate-900">{{ project.stats?.progress || 0 }}%</span>
                  </div>
                  <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      class="bg-indigo-600 h-full rounded-full transition-all duration-500"
                      [style.width.%]="project.stats?.progress || 0"
                    ></div>
                  </div>
                </div>

                <div class="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <span class="inline-flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <span class="font-medium text-slate-700">{{ project.stats?.completedTasks || 0 }} / {{ project.stats?.totalTasks || 0 }}</span> tasks
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"/>
                    </svg>
                    {{ project.deadline | date: 'MMM d, y' }}
                  </span>
                </div>

                <div class="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div class="flex -space-x-2">
                    @for (member of project.members.slice(0, 4); track member._id || member.id) {
                      <div
                        class="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-white text-[10px] font-semibold ring-2 ring-white"
                        [title]="member.name"
                      >
                        {{ getInitials(member.name) }}
                      </div>
                    }
                    @if (project.members.length > 4) {
                      <div class="w-7 h-7 bg-slate-200 rounded-full flex items-center justify-center text-slate-700 text-[10px] font-semibold ring-2 ring-white">
                        +{{ project.members.length - 4 }}
                      </div>
                    }
                  </div>

                  <div class="flex items-center gap-1">
                    <a
                      [routerLink]="['/projects', project._id]"
                      class="px-3 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
                    >
                      Open
                    </a>
                    @if (canManage(project)) {
                      <button
                        (click)="openEditModal(project)"
                        class="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit project"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"/>
                        </svg>
                      </button>
                      <button
                        (click)="deleteProject(project)"
                        class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete project"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/>
                        </svg>
                      </button>
                    }
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Create / Edit Project Modal -->
    @if (showModal()) {
      <div
        (click)="closeModal()"
        class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in"
      >
        <div
          (click)="$event.stopPropagation()"
          class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto animate-modal-in"
        >
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-900">{{ editingProject() ? 'Edit Project' : 'Create New Project' }}</h2>
              <p class="text-xs text-slate-500 mt-0.5">{{ editingProject() ? 'Update project details and status.' : 'Set up a new project workspace for your team.' }}</p>
            </div>
            <button (click)="closeModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <form [formGroup]="projectForm" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Project Name</label>
              <input
                type="text"
                formControlName="name"
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                placeholder="e.g. Website Redesign"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea
                formControlName="description"
                rows="3"
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                placeholder="What is this project about?"
              ></textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
                <input
                  type="date"
                  formControlName="startDate"
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Deadline</label>
                <input
                  type="date"
                  formControlName="deadline"
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                />
              </div>
            </div>

            @if (editingProject()) {
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                <select
                  formControlName="status"
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                >
                  <option value="active">Active</option>
                  <option value="on-hold">On Hold</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            }

            <div class="flex gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                (click)="closeModal()"
                class="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="projectForm.invalid || submitting()"
                class="flex-1 px-4 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm shadow-indigo-600/20"
              >
                {{ submitting() ? 'Saving...' : (editingProject() ? 'Save Changes' : 'Create Project') }}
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
  showModal = signal(false);
  submitting = signal(false);
  editingProject = signal<Project | null>(null);
  searchQuery = signal('');
  statusFilter = signal('');

  filteredProjects = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();
    return this.projects().filter(p => {
      const matchesStatus = !status || p.status === status;
      const matchesQ = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      return matchesStatus && matchesQ;
    });
  });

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
      error: () => {
        this.toastService.error('Failed to load projects');
        this.loading.set(false);
      }
    });
  }

  canManage(project: Project): boolean {
    const user = this.currentUser();
    if (!user) return false;
    const ownerId = project.owner?._id || project.owner?.id;
    return isSuperAdminRole(user.role) || ownerId === user.id || project.projectRole === 'admin' || project.projectRole === 'owner';
  }

  openCreateModal(): void {
    this.editingProject.set(null);
    const today = new Date().toISOString().split('T')[0];
    this.projectForm.reset({ status: 'active', startDate: today });
    this.showModal.set(true);
  }

  openEditModal(project: Project): void {
    this.editingProject.set(project);
    this.projectForm.patchValue({
      name: project.name,
      description: project.description,
      startDate: new Date(project.startDate).toISOString().split('T')[0],
      deadline: new Date(project.deadline).toISOString().split('T')[0],
      status: project.status
    });
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingProject.set(null);
  }

  onSubmit(): void {
    if (this.projectForm.invalid) return;

    this.submitting.set(true);
    const editing = this.editingProject();
    const req = editing
      ? this.projectService.update(editing._id, this.projectForm.value)
      : this.projectService.create(this.projectForm.value);

    req.subscribe({
      next: () => {
        this.submitting.set(false);
        this.toastService.success(editing ? 'Project updated!' : 'Project created successfully!');
        this.closeModal();
        this.loadProjects();
      },
      error: (error) => {
        this.submitting.set(false);
        this.toastService.error(error.error?.error || 'Failed to save project');
      }
    });
  }

  deleteProject(project: Project): void {
    if (!confirm(`Delete "${project.name}" and all its tasks? This cannot be undone.`)) return;

    this.projectService.delete(project._id).subscribe({
      next: () => {
        this.toastService.success('Project deleted');
        this.loadProjects();
      },
      error: (error) => {
        this.toastService.error(error.error?.error || 'Failed to delete project');
      }
    });
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      active: 'bg-emerald-100 text-emerald-700',
      completed: 'bg-indigo-100 text-indigo-700',
      'on-hold': 'bg-amber-100 text-amber-700',
      archived: 'bg-slate-100 text-slate-600'
    };
    return classes[status] || 'bg-slate-100 text-slate-700';
  }

  getInitials(name: string): string {
    return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
