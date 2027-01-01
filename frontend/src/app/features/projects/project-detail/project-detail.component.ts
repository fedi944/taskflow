import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../../core/services/project.service';
import { TaskService } from '../../../core/services/task.service';
import { TeamService } from '../../../core/services/team.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Project } from '../../../models/project.model';
import { Task, TaskStatus } from '../../../models/task.model';
import { User, UserWithStats, isSuperAdminRole } from '../../../models/user.model';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, ReactiveFormsModule],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 space-y-6">
      <a routerLink="/projects" class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"/>
        </svg>
        Back to Projects
      </a>

      @if (loading()) {
        <div class="bg-white rounded-2xl border border-slate-200/80 p-8 animate-pulse h-40"></div>
      } @else if (!project()) {
        <div class="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
          <p class="text-slate-700 font-semibold mb-2">Project not found</p>
          <a routerLink="/projects" class="text-sm font-medium text-indigo-600 hover:underline">Return to projects</a>
        </div>
      } @else {
        <!-- Hero card -->
        <div class="bg-white rounded-2xl border border-slate-200/80 p-6">
          <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2.5">
                <h1 class="text-2xl font-bold text-slate-900 tracking-tight">{{ project()!.name }}</h1>
                <span [class]="getStatusClass(project()!.status)" class="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize">
                  {{ project()!.status }}
                </span>
              </div>
              <p class="text-sm text-slate-500 mt-2 max-w-3xl leading-relaxed">{{ project()!.description }}</p>
              <div class="flex flex-wrap items-center gap-4 mt-4 text-xs text-slate-500">
                <span>Start: <strong class="text-slate-700">{{ project()!.startDate | date: 'MMM d, y' }}</strong></span>
                <span>Deadline: <strong class="text-slate-700">{{ project()!.deadline | date: 'MMM d, y' }}</strong></span>
                <span>Owner: <strong class="text-slate-700">{{ project()!.owner?.name }}</strong></span>
              </div>
            </div>

            <button
              (click)="openTaskModal()"
              class="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shrink-0 shadow-sm shadow-indigo-600/20"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
              </svg>
              Add Task
            </button>
          </div>

          <!-- Progress bar -->
          <div class="mt-6 pt-5 border-t border-slate-100">
            <div class="flex items-center justify-between text-xs mb-2">
              <span class="font-medium text-slate-500">Overall Completion</span>
              <span class="font-bold text-indigo-600">{{ project()!.stats?.progress || 0 }}%</span>
            </div>
            <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div class="bg-indigo-600 h-full rounded-full transition-all duration-500" [style.width.%]="project()!.stats?.progress || 0"></div>
            </div>
          </div>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="bg-white rounded-2xl border border-slate-200/80 p-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Tasks</p>
            <p class="text-2xl font-bold text-slate-900 mt-1.5">{{ project()!.stats?.totalTasks || 0 }}</p>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">To Do</p>
            <p class="text-2xl font-bold text-slate-700 mt-1.5">{{ project()!.stats?.todoTasks || 0 }}</p>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">In Progress</p>
            <p class="text-2xl font-bold text-indigo-600 mt-1.5">{{ project()!.stats?.inProgressTasks || 0 }}</p>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200/80 p-5">
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Completed</p>
            <p class="text-2xl font-bold text-emerald-600 mt-1.5">{{ project()!.stats?.completedTasks || 0 }}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Tasks List -->
          <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 class="text-base font-semibold text-slate-900">Tasks ({{ tasks().length }})</h2>
              <a routerLink="/kanban" class="text-xs font-semibold text-indigo-600 hover:text-indigo-700">Open Board →</a>
            </div>
            @if (tasks().length === 0) {
              <div class="p-12 text-center">
                <p class="text-sm text-slate-500 mb-3">No tasks in this project yet.</p>
                <button (click)="openTaskModal()" class="text-xs font-semibold text-indigo-600 hover:underline">+ Add the first task</button>
              </div>
            } @else {
              <div class="divide-y divide-slate-100">
                @for (task of tasks(); track task._id) {
                  <div class="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
                    <div class="min-w-0 flex-1">
                      <p class="text-sm font-semibold text-slate-900 truncate">{{ task.title }}</p>
                      <div class="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                        <span>Due {{ task.dueDate | date: 'MMM d' }}</span>
                        @if (task.assignedTo) {
                          <span>· {{ task.assignedTo.name }}</span>
                        }
                      </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <select
                        [value]="task.status"
                        (change)="changeTaskStatus(task, $any($event.target).value)"
                        class="text-xs font-medium px-2.5 py-1 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="review">In Review</option>
                        <option value="done">Done</option>
                      </select>
                      <span [class]="getPriorityClass(task.priority)" class="text-[11px] font-semibold capitalize px-2.5 py-1 rounded-full">
                        {{ task.priority }}
                      </span>
                      @if (canDeleteTask(task)) {
                        <button
                          (click)="deleteTask(task)"
                          class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete task"
                        >
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/>
                          </svg>
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Team Members Panel -->
          <div class="bg-white rounded-2xl border border-slate-200/80 p-6 h-fit">
            <h2 class="text-base font-semibold text-slate-900 mb-4">Team ({{ project()!.members.length }})</h2>

            @if (project()!.inviteCode) {
              <div class="mb-4 p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between gap-2">
                <div>
                  <p class="text-[10px] font-semibold uppercase tracking-wider text-indigo-500">Invite Code</p>
                  <p class="text-sm font-mono font-bold text-indigo-900 tracking-widest">{{ project()!.inviteCode }}</p>
                </div>
                <button
                  (click)="copyInviteCode(project()!.inviteCode!)"
                  class="px-2.5 py-1.5 text-xs font-semibold bg-white text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-600 hover:text-white transition-colors"
                >
                  Copy
                </button>
              </div>
            }

            @if (canAdmin()) {
              <div class="flex gap-2 mb-4">
                <select
                  #memberSelect
                  class="flex-1 min-w-0 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                >
                  <option value="">Add member...</option>
                  @for (user of availableUsers(); track user._id || user.id) {
                    <option [value]="user._id || user.id">{{ user.name }}</option>
                  }
                </select>
                <button
                  (click)="addMember(memberSelect.value); memberSelect.value = ''"
                  class="px-3 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shrink-0"
                >
                  Add
                </button>
              </div>
            }

            <div class="space-y-3">
              @for (member of project()!.members; track member._id || member.id) {
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="w-9 h-9 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                      {{ getInitials(member.name) }}
                    </div>
                    <div class="min-w-0">
                      <p class="text-sm font-medium text-slate-900 truncate">{{ member.name }}</p>
                      <p class="text-xs text-slate-500 truncate">{{ getMemberRoleLabel(member) }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    @if (canChangeProjectRoles() && !isProjectOwnerMember(member)) {
                      <select
                        [value]="getMemberProjectRole(member)"
                        (change)="changeMemberProjectRole(member, $any($event.target).value)"
                        [class]="getMemberProjectRole(member) === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'"
                        class="text-[10px] font-semibold px-2 py-0.5 rounded-full border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      >
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                      </select>
                    } @else {
                      <span
                        [class]="isProjectOwnerMember(member) || getMemberProjectRole(member) === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'"
                        class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      >
                        {{ getMemberRoleLabel(member) }}
                      </span>
                    }

                    @if (canAdmin() && !isProjectOwnerMember(member)) {
                      <button
                        (click)="removeMember(member._id || member.id)"
                        class="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                        title="Remove member"
                      >
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>

    <!-- Add Task Modal -->
    @if (showTaskModal()) {
      <div (click)="showTaskModal.set(false)" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
        <div (click)="$event.stopPropagation()" class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full animate-modal-in">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-slate-900">Add Task</h2>
            <button (click)="showTaskModal.set(false)" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>
          <form [formGroup]="taskForm" (ngSubmit)="createTask()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
              <input type="text" formControlName="title" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" placeholder="Task title" />
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea formControlName="description" rows="3" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" placeholder="Task description"></textarea>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Priority</label>
                <select formControlName="priority" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Due Date</label>
                <input type="date" formControlName="dueDate" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Assign To</label>
              <select formControlName="assignedTo" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                <option value="">Unassigned</option>
                @for (m of project()?.members || []; track m._id || m.id) {
                  <option [value]="m._id || m.id">{{ m.name }}</option>
                }
              </select>
            </div>
            <div class="flex gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="showTaskModal.set(false)" class="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50">Cancel</button>
              <button type="submit" [disabled]="taskForm.invalid || submitting()" class="flex-1 px-4 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                {{ submitting() ? 'Creating...' : 'Create Task' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class ProjectDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private projectService = inject(ProjectService);
  private taskService = inject(TaskService);
  private teamService = inject(TeamService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  currentUser = this.authService.currentUser;
  project = signal<Project | null>(null);
  tasks = signal<Task[]>([]);
  allUsers = signal<UserWithStats[]>([]);
  loading = signal(true);
  showTaskModal = signal(false);
  submitting = signal(false);

  taskForm: FormGroup;

  availableUsers = computed(() => {
    const proj = this.project();
    if (!proj) return [];
    const memberIds = new Set(proj.members.map(m => m._id || m.id));
    return this.allUsers().filter(u => !memberIds.has(u._id || u.id));
  });

  constructor() {
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      priority: ['medium'],
      status: ['todo'],
      dueDate: ['', Validators.required],
      assignedTo: ['']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadProject(id);
      this.loadTasks(id);
      this.loadAllUsers();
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

  loadAllUsers(): void {
    this.teamService.getAllUsers().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.allUsers.set(res.data);
        }
      }
    });
  }

  isOwner(): boolean {
    const user = this.currentUser();
    const proj = this.project();
    if (!user || !proj) return false;
    return (proj.owner?._id || proj.owner?.id) === user.id;
  }

  canChangeProjectRoles(): boolean {
    return this.isOwner() || isSuperAdminRole(this.currentUser()?.role);
  }

  canAdmin(): boolean {
    const proj = this.project();
    if (!proj) return false;
    return this.canChangeProjectRoles() || proj.projectRole === 'admin' || proj.projectRole === 'owner';
  }

  isProjectOwnerMember(member: User): boolean {
    const proj = this.project();
    if (!proj) return false;
    return (member._id || member.id) === (proj.owner?._id || proj.owner?.id);
  }

  getMemberProjectRole(member: User): 'admin' | 'member' {
    const proj = this.project();
    if (!proj) return 'member';
    const memberId = member._id || member.id;
    const entry = (proj.memberRoles || []).find((mr) => {
      const uid = typeof mr.user === 'string' ? mr.user : (mr.user._id || mr.user.id);
      return uid === memberId;
    });
    return entry?.role === 'admin' ? 'admin' : 'member';
  }

  getMemberRoleLabel(member: User): string {
    if (this.isProjectOwnerMember(member)) return 'Owner';
    return this.getMemberProjectRole(member) === 'admin' ? 'Admin' : 'Member';
  }

  changeMemberProjectRole(member: User, role: 'admin' | 'member'): void {
    const proj = this.project();
    if (!proj) return;
    const memberId = member._id || member.id;
    this.projectService.updateMemberRole(proj._id, memberId, role).subscribe({
      next: () => {
        this.toastService.success(`${member.name} is now Project ${role === 'admin' ? 'Admin' : 'Member'}`);
        this.loadProject(proj._id);
      },
      error: (err) => this.toastService.error(err.error?.error || 'Failed to update project role')
    });
  }

  canDeleteTask(task: Task): boolean {
    const user = this.currentUser();
    if (!user) return false;
    const creatorId = task.createdBy?._id || task.createdBy?.id;
    return this.canAdmin() || creatorId === user.id;
  }

  openTaskModal(): void {
    this.taskForm.reset({ priority: 'medium', status: 'todo', assignedTo: '' });
    this.showTaskModal.set(true);
  }

  createTask(): void {
    const proj = this.project();
    if (this.taskForm.invalid || !proj) return;
    this.submitting.set(true);
    const payload = { ...this.taskForm.value, project: proj._id };
    if (!payload.assignedTo) delete payload.assignedTo;

    this.taskService.create(payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toastService.success('Task created!');
        this.showTaskModal.set(false);
        this.loadTasks(proj._id);
        this.loadProject(proj._id);
      },
      error: (err) => {
        this.submitting.set(false);
        this.toastService.error(err.error?.error || 'Failed to create task');
      }
    });
  }

  changeTaskStatus(task: Task, status: TaskStatus): void {
    const proj = this.project();
    this.taskService.updateStatus(task._id, status).subscribe({
      next: () => {
        this.toastService.success('Status updated');
        if (proj) {
          this.loadTasks(proj._id);
          this.loadProject(proj._id);
        }
      },
      error: (err) => this.toastService.error(err.error?.error || 'Failed to update status')
    });
  }

  deleteTask(task: Task): void {
    if (!confirm(`Delete "${task.title}"?`)) return;
    const proj = this.project();
    this.taskService.delete(task._id).subscribe({
      next: () => {
        this.toastService.success('Task deleted');
        if (proj) {
          this.loadTasks(proj._id);
          this.loadProject(proj._id);
        }
      },
      error: (err) => this.toastService.error(err.error?.error || 'Delete failed')
    });
  }

  copyInviteCode(code: string): void {
    navigator.clipboard?.writeText(code).then(
      () => this.toastService.success(`Invite code "${code}" copied!`),
      () => this.toastService.info(`Invite code: ${code}`)
    );
  }

  addMember(userId: string): void {
    const proj = this.project();
    if (!proj || !userId) return;
    this.projectService.addMember(proj._id, userId).subscribe({
      next: () => {
        this.toastService.success('Member added');
        this.loadProject(proj._id);
      },
      error: (err) => this.toastService.error(err.error?.error || 'Failed to add member')
    });
  }

  removeMember(userId: string): void {
    const proj = this.project();
    if (!proj || !confirm('Remove this member from the project?')) return;
    this.projectService.removeMember(proj._id, userId).subscribe({
      next: () => {
        this.toastService.success('Member removed');
        this.loadProject(proj._id);
      },
      error: (err) => this.toastService.error(err.error?.error || 'Failed to remove member')
    });
  }

  getInitials(name: string): string {
    return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      active: 'bg-emerald-100 text-emerald-700',
      completed: 'bg-indigo-100 text-indigo-700',
      'on-hold': 'bg-amber-100 text-amber-700',
      archived: 'bg-slate-100 text-slate-600'
    };
    return map[status] || 'bg-slate-100 text-slate-700';
  }

  getPriorityClass(priority: string): string {
    const map: Record<string, string> = {
      low: 'bg-emerald-100 text-emerald-700',
      medium: 'bg-amber-100 text-amber-700',
      high: 'bg-orange-100 text-orange-700',
      urgent: 'bg-rose-100 text-rose-700'
    };
    return map[priority] || 'bg-slate-100 text-slate-700';
  }
}
