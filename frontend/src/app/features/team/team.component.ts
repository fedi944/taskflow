import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TeamService } from '../../core/services/team.service';
import { ProjectService } from '../../core/services/project.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { UserRole, UserWithStats, formatGlobalRole, isSuperAdminRole } from '../../models/user.model';
import { Project } from '../../models/project.model';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, RouterLink],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Team Management</h1>
          <p class="text-sm text-slate-500 mt-1">
            {{ members().length }} workspace {{ members().length === 1 ? 'member' : 'members' }} · Invite teammates, manage roles, or join a project.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <button
            (click)="openJoinModal()"
            class="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-xs"
          >
            <svg class="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"/>
            </svg>
            Join with Code
          </button>

          @if (isAdmin()) {
            <button
              (click)="openAddModal()"
              class="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z"/>
              </svg>
              Add Member
            </button>
          }
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="relative flex-1 max-w-sm">
          <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/>
          </svg>
          <input
            type="text"
            [value]="searchQuery()"
            (input)="searchQuery.set($any($event.target).value)"
            placeholder="Search by name or email..."
            class="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          />
        </div>

        <div class="flex items-center gap-3">
          <select
            [value]="roleFilter()"
            (change)="roleFilter.set($any($event.target).value)"
            class="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            <option value="">All Roles</option>
            <option value="super_admin">Super Admins</option>
            <option value="member">Members</option>
          </select>
        </div>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (i of [1,2,3]; track i) {
            <div class="bg-white rounded-2xl border border-slate-200/80 p-6 animate-pulse h-52"></div>
          }
        </div>
      } @else if (filteredMembers().length === 0) {
        <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center">
          <p class="text-slate-700 font-semibold mb-1">No team members found</p>
          <p class="text-sm text-slate-500">Try adjusting your search or add a new member to get started.</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          @for (member of filteredMembers(); track member._id || member.id) {
            <div class="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col hover:shadow-md hover:border-indigo-200 transition-all">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-start gap-3.5 min-w-0">
                  <div
                    class="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-base font-bold shrink-0 shadow-sm"
                    [class]="getAvatarGradient(member.name)"
                  >
                    {{ getInitials(member.name) }}
                  </div>

                  <div class="min-w-0">
                    <h3 class="text-base font-semibold text-slate-900 truncate">{{ member.name }}</h3>
                    <p class="text-xs text-slate-500 truncate mt-0.5">{{ member.email }}</p>

                    @if (isAdmin() && !isSelf(member)) {
                      <select
                        [value]="isMemberSuperAdmin(member) ? 'super_admin' : 'member'"
                        (change)="changeRole(member, $any($event.target).value)"
                        [class]="isMemberSuperAdmin(member) ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'"
                        class="mt-2.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      >
                        <option value="member">Member</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    } @else {
                      <span
                        [class]="isMemberSuperAdmin(member) ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'"
                        class="inline-block mt-2.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                      >
                        {{ formatRole(member.role) }}{{ isSelf(member) ? ' (You)' : '' }}
                      </span>
                    }
                  </div>
                </div>

                @if (isAdmin() && !isSelf(member)) {
                  <button
                    (click)="removeMember(member)"
                    class="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                    title="Remove member"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/>
                    </svg>
                  </button>
                }
              </div>

              <!-- Projects -->
              <div class="mt-4">
                <p class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Projects</p>
                @if (member.projects && member.projects.length > 0) {
                  <div class="flex flex-wrap gap-1.5">
                    @for (p of member.projects.slice(0, 3); track p._id) {
                      <a
                        [routerLink]="['/projects', p._id]"
                        class="px-2 py-0.5 text-[11px] font-medium bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 rounded-md transition-colors truncate max-w-[140px]"
                      >
                        {{ p.name }}
                      </a>
                    }
                    @if (member.projects.length > 3) {
                      <span class="px-2 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-500 rounded-md">
                        +{{ member.projects.length - 3 }} more
                      </span>
                    }
                  </div>
                } @else {
                  <p class="text-xs text-slate-400">No projects assigned yet</p>
                }
              </div>

              <!-- Stats -->
              <div class="mt-auto pt-4">
                <div class="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                  <div class="bg-slate-50 rounded-xl p-2.5 text-center">
                    <p class="text-lg font-bold text-indigo-600">{{ member.stats.assignedTasks }}</p>
                    <p class="text-[11px] font-medium text-slate-500">Active Tasks</p>
                  </div>
                  <div class="bg-slate-50 rounded-xl p-2.5 text-center">
                    <p class="text-lg font-bold text-emerald-600">{{ member.stats.completedTasks }}</p>
                    <p class="text-[11px] font-medium text-slate-500">Completed</p>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Add Member Modal (Admin) -->
    @if (showAddModal()) {
      <div (click)="showAddModal.set(false)" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
        <div (click)="$event.stopPropagation()" class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full max-h-[90vh] overflow-y-auto animate-modal-in">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-900">Add Team Member</h2>
              <p class="text-xs text-slate-500 mt-0.5">Create an account and optionally assign them to projects.</p>
            </div>
            <button (click)="showAddModal.set(false)" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <form [formGroup]="addForm" (ngSubmit)="submitAddMember()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
              <input type="text" formControlName="name" placeholder="Jane Doe" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
              <input type="email" formControlName="email" placeholder="jane@company.com" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Temporary Password</label>
                <input type="password" formControlName="password" placeholder="Min. 6 characters" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
                <select formControlName="role" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                  <option value="member">Member</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
            </div>

            @if (projects().length > 0) {
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-2">Assign to Projects (optional)</label>
                <div class="space-y-1.5 max-h-36 overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl p-3">
                  @for (p of projects(); track p._id) {
                    <label class="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer py-1 px-1.5 rounded-lg hover:bg-white">
                      <input
                        type="checkbox"
                        [checked]="selectedProjectIds().includes(p._id)"
                        (change)="toggleProjectSelection(p._id)"
                        class="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span class="truncate">{{ p.name }}</span>
                    </label>
                  }
                </div>
              </div>
            }

            <div class="flex gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="showAddModal.set(false)" class="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50">Cancel</button>
              <button type="submit" [disabled]="addForm.invalid || submitting()" class="flex-1 px-4 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                {{ submitting() ? 'Adding...' : 'Add Member' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Join Project with Invite Code Modal -->
    @if (showJoinModal()) {
      <div (click)="showJoinModal.set(false)" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
        <div (click)="$event.stopPropagation()" class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full animate-modal-in">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-900">Join a Project Team</h2>
              <p class="text-xs text-slate-500 mt-0.5">Enter the 6-character invite code shared by a project owner.</p>
            </div>
            <button (click)="showJoinModal.set(false)" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <form (ngSubmit)="submitJoinCode()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Invite Code</label>
              <input
                type="text"
                [(ngModel)]="joinCode"
                name="joinCode"
                placeholder="e.g. A7K9X2"
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono uppercase tracking-widest text-center focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />
            </div>

            <div class="flex gap-3 pt-2">
              <button type="button" (click)="showJoinModal.set(false)" class="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50">Cancel</button>
              <button type="submit" [disabled]="!joinCode.trim() || joining()" class="flex-1 px-4 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                {{ joining() ? 'Joining...' : 'Join Project' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class TeamComponent implements OnInit {
  private teamService = inject(TeamService);
  private projectService = inject(ProjectService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  currentUser = this.authService.currentUser;
  members = signal<UserWithStats[]>([]);
  projects = signal<Project[]>([]);
  loading = signal(true);
  searchQuery = signal('');
  roleFilter = signal('');

  showAddModal = signal(false);
  submitting = signal(false);
  selectedProjectIds = signal<string[]>([]);

  showJoinModal = signal(false);
  joining = signal(false);
  joinCode = '';

  addForm: FormGroup;

  isAdmin = computed(() => isSuperAdminRole(this.currentUser()?.role));

  filteredMembers = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const role = this.roleFilter();
    return this.members().filter(m => {
      const matchesRole = !role || (role === 'super_admin' ? isSuperAdminRole(m.role) : !isSuperAdminRole(m.role));
      const matchesQ = !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
      return matchesRole && matchesQ;
    });
  });

  constructor() {
    this.addForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['member', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadTeam();
    this.loadProjects();
  }

  loadTeam(): void {
    this.loading.set(true);
    this.teamService.getAllUsers().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.members.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('Failed to load team members');
        this.loading.set(false);
      }
    });
  }

  loadProjects(): void {
    this.projectService.getAll().subscribe({
      next: (res) => {
        if (res.success && res.data) this.projects.set(res.data);
      }
    });
  }

  isMemberSuperAdmin(member: UserWithStats): boolean {
    return isSuperAdminRole(member.role);
  }

  formatRole(role: string): string {
    return formatGlobalRole(role);
  }

  isSelf(member: UserWithStats): boolean {
    return (member._id || member.id) === this.currentUser()?.id;
  }

  openAddModal(): void {
    this.addForm.reset({ role: 'member' });
    this.selectedProjectIds.set([]);
    this.showAddModal.set(true);
  }

  toggleProjectSelection(projectId: string): void {
    this.selectedProjectIds.update(ids =>
      ids.includes(projectId) ? ids.filter(id => id !== projectId) : [...ids, projectId]
    );
  }

  submitAddMember(): void {
    if (this.addForm.invalid) return;
    this.submitting.set(true);
    const payload = {
      ...this.addForm.value,
      projectIds: this.selectedProjectIds()
    };

    this.teamService.addMember(payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.showAddModal.set(false);
        this.toastService.success('Team member added!');
        this.loadTeam();
      },
      error: (err) => {
        this.submitting.set(false);
        this.toastService.error(err.error?.error || 'Failed to add member');
      }
    });
  }

  changeRole(member: UserWithStats, newRole: UserRole): void {
    const id = member._id || member.id;
    this.teamService.updateMemberRole(id, newRole).subscribe({
      next: () => {
        member.role = newRole;
        this.toastService.success(`${member.name} is now ${formatGlobalRole(newRole)}`);
      },
      error: (err) => {
        this.toastService.error(err.error?.error || 'Failed to update role');
        this.loadTeam();
      }
    });
  }

  removeMember(member: UserWithStats): void {
    if (!confirm(`Remove "${member.name}" from the workspace? Their assigned tasks will become unassigned.`)) return;
    const id = member._id || member.id;
    this.teamService.removeMember(id).subscribe({
      next: () => {
        this.toastService.success(`${member.name} removed`);
        this.loadTeam();
      },
      error: (err) => {
        this.toastService.error(err.error?.error || 'Failed to remove member');
      }
    });
  }

  openJoinModal(): void {
    this.joinCode = '';
    this.showJoinModal.set(true);
  }

  submitJoinCode(): void {
    const code = this.joinCode.trim();
    if (!code) return;
    this.joining.set(true);
    this.teamService.joinByCode(code).subscribe({
      next: (res) => {
        this.joining.set(false);
        this.showJoinModal.set(false);
        this.toastService.success(res.data?.message || 'Joined project!');
        this.loadTeam();
        this.loadProjects();
      },
      error: (err) => {
        this.joining.set(false);
        this.toastService.error(err.error?.error || 'Invalid invite code');
      }
    });
  }

  getInitials(name: string): string {
    return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getAvatarGradient(_name: string): string {
    return 'bg-indigo-600';
  }
}
