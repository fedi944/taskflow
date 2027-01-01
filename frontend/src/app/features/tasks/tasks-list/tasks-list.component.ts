import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { ProjectService } from '../../../core/services/project.service';
import { TeamService } from '../../../core/services/team.service';
import { CommentService } from '../../../core/services/comment.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { Task, TaskStatus } from '../../../models/task.model';
import { Project } from '../../../models/project.model';
import { UserWithStats, isSuperAdminRole } from '../../../models/user.model';
import { Comment } from '../../../models/comment.model';

@Component({
  selector: 'app-tasks-list',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, DatePipe],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Tasks</h1>
          <p class="text-sm text-slate-500 mt-1">Track, filter, and collaborate on your tasks.</p>
        </div>

        <div class="flex items-center gap-3">
          <!-- Scope toggle -->
          <div class="inline-flex p-1 bg-slate-200/70 rounded-xl">
            <button
              (click)="setMyTasks(false)"
              [class]="!myTasksOnly() ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all"
            >
              All Tasks
            </button>
            <button
              (click)="setMyTasks(true)"
              [class]="myTasksOnly() ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'"
              class="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all"
            >
              My Tasks
            </button>
          </div>

          <button
            (click)="openCreateModal()"
            class="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
            </svg>
            New Task
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-2xl border border-slate-200/80 p-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div class="relative lg:col-span-2">
            <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/>
            </svg>
            <input
              type="text"
              [value]="searchQuery()"
              (input)="searchQuery.set($any($event.target).value)"
              placeholder="Search tasks..."
              class="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          <select
            [value]="statusFilter()"
            (change)="onFilterChange('status', $any($event.target).value)"
            class="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="review">In Review</option>
            <option value="done">Done</option>
          </select>

          <select
            [value]="priorityFilter()"
            (change)="onFilterChange('priority', $any($event.target).value)"
            class="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>

          <div class="flex gap-2">
            <select
              [value]="projectFilter()"
              (change)="onFilterChange('project', $any($event.target).value)"
              class="flex-1 min-w-0 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <option value="">All Projects</option>
              @for (project of projects(); track project._id) {
                <option [value]="project._id">{{ project.name }}</option>
              }
            </select>
            @if (hasActiveFilters()) {
              <button
                (click)="clearFilters()"
                class="px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors shrink-0"
                title="Clear filters"
              >
                Reset
              </button>
            }
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="bg-white rounded-2xl border border-slate-200/80 p-8 animate-pulse space-y-4">
          @for (i of [1,2,3,4]; track i) {
            <div class="h-12 bg-slate-100 rounded-xl"></div>
          }
        </div>
      } @else if (filteredTasks().length === 0) {
        <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-14 text-center">
          <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <p class="text-slate-800 font-semibold mb-1">No tasks found</p>
          <p class="text-sm text-slate-500 mb-5">Create a task or adjust your filters to see more results.</p>
          <button (click)="openCreateModal()" class="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors">
            Create Task
          </button>
        </div>
      } @else {
        <div class="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-slate-100">
              <thead class="bg-slate-50/80">
                <tr>
                  <th class="px-5 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Task</th>
                  <th class="px-5 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Project</th>
                  <th class="px-5 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Assignee</th>
                  <th class="px-5 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
                  <th class="px-5 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th class="px-5 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Due Date</th>
                  <th class="px-5 py-3.5 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (task of filteredTasks(); track task._id) {
                  <tr class="hover:bg-slate-50/70 transition-colors">
                    <td class="px-5 py-4 min-w-[220px]">
                      <button (click)="openCommentsModal(task)" class="text-left group">
                        <div class="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{{ task.title }}</div>
                        <div class="text-xs text-slate-500 truncate max-w-xs mt-0.5">{{ task.description }}</div>
                      </button>
                    </td>
                    <td class="px-5 py-4 text-sm text-slate-700 whitespace-nowrap">
                      <span class="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-700 rounded-lg">
                        {{ getProjectName(task.project) }}
                      </span>
                    </td>
                    <td class="px-5 py-4 whitespace-nowrap">
                      @if (task.assignedTo) {
                        <div class="flex items-center gap-2">
                          <div class="w-6 h-6 rounded-full bg-indigo-600 text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
                            {{ getInitials(task.assignedTo.name) }}
                          </div>
                          <span class="text-xs font-medium text-slate-700">{{ task.assignedTo.name }}</span>
                        </div>
                      } @else {
                        <span class="text-xs text-slate-400">Unassigned</span>
                      }
                    </td>
                    <td class="px-5 py-4 whitespace-nowrap">
                      <span [class]="getPriorityClass(task.priority)" class="px-2.5 py-0.5 text-[11px] font-semibold capitalize rounded-full">
                        {{ task.priority }}
                      </span>
                    </td>
                    <td class="px-5 py-4 whitespace-nowrap">
                      <select
                        [value]="task.status"
                        (change)="quickStatusUpdate(task, $any($event.target).value)"
                        [class]="getStatusSelectClass(task.status)"
                        class="text-xs font-semibold px-2.5 py-1 rounded-full border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                      >
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="review">In Review</option>
                        <option value="done">Done</option>
                      </select>
                    </td>
                    <td class="px-5 py-4 text-xs whitespace-nowrap" [class]="isOverdue(task) ? 'text-rose-600 font-semibold' : 'text-slate-600'">
                      {{ task.dueDate | date: 'MMM d, y' }}
                      @if (isOverdue(task)) {
                        <span class="block text-[10px] font-medium text-rose-500">Overdue</span>
                      }
                    </td>
                    <td class="px-5 py-4 text-right whitespace-nowrap">
                      <div class="inline-flex items-center gap-1">
                        <button
                          (click)="openCommentsModal(task)"
                          class="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Comments & details"
                        >
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/>
                          </svg>
                        </button>
                        <button
                          (click)="editTask(task)"
                          class="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit task"
                        >
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"/>
                          </svg>
                        </button>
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
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>

    <!-- Create / Edit Modal -->
    @if (showModal()) {
      <div (click)="closeModal()" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
        <div (click)="$event.stopPropagation()" class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[90vh] overflow-y-auto animate-modal-in">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-900">{{ editingTask() ? 'Edit Task' : 'Create Task' }}</h2>
              @if (isMemberRestrictedEdit()) {
                <p class="text-xs text-amber-600 mt-0.5">As a member, you can update the status and description.</p>
              }
            </div>
            <button (click)="closeModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
              <input type="text" formControlName="title" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60" placeholder="What needs to be done?" />
            </div>

            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea formControlName="description" rows="3" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" placeholder="Add context or acceptance criteria..."></textarea>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Project</label>
                <select formControlName="project" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60">
                  <option value="">Select project</option>
                  @for (project of projects(); track project._id) {
                    <option [value]="project._id">{{ project.name }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Assign To</label>
                <select formControlName="assignedTo" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60">
                  <option value="">Unassigned</option>
                  @for (user of users(); track user._id || user.id) {
                    <option [value]="user._id || user.id">{{ user.name }}</option>
                  }
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Priority</label>
                <select formControlName="priority" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                <select formControlName="status" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="review">In Review</option>
                  <option value="done">Done</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Due Date</label>
                <input type="date" formControlName="dueDate" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60" />
              </div>
            </div>

            <div class="flex gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="closeModal()" class="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50">
                Cancel
              </button>
              <button type="submit" [disabled]="taskForm.invalid || submitting()" class="flex-1 px-4 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 shadow-sm shadow-indigo-600/20">
                {{ submitting() ? 'Saving...' : (editingTask() ? 'Save Changes' : 'Create Task') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Task Comments & Detail Modal -->
    @if (activeTask()) {
      <div (click)="activeTask.set(null)" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
        <div (click)="$event.stopPropagation()" class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-xl w-full max-h-[85vh] flex flex-col animate-modal-in">
          <div class="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
            <div class="min-w-0">
              <h2 class="text-lg font-semibold text-slate-900">{{ activeTask()!.title }}</h2>
              <div class="flex flex-wrap items-center gap-2 mt-2">
                <span class="px-2.5 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded-full">{{ getProjectName(activeTask()!.project) }}</span>
                <span [class]="getPriorityClass(activeTask()!.priority)" class="px-2.5 py-0.5 text-[11px] font-semibold capitalize rounded-full">{{ activeTask()!.priority }}</span>
                <span class="text-xs text-slate-500">Due {{ activeTask()!.dueDate | date: 'MMM d, y' }}</span>
              </div>
            </div>
            <button (click)="activeTask.set(null)" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <div class="p-6 overflow-y-auto space-y-6 flex-1">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description</p>
              <p class="text-sm text-slate-700 leading-relaxed">{{ activeTask()!.description }}</p>
            </div>

            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Comments ({{ comments().length }})</p>

              <form (ngSubmit)="postComment()" class="flex gap-2 mb-5">
                <input
                  type="text"
                  [(ngModel)]="newComment"
                  name="newComment"
                  placeholder="Write a comment..."
                  class="flex-1 px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                />
                <button
                  type="submit"
                  [disabled]="!newComment.trim() || postingComment()"
                  class="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50"
                >
                  Post
                </button>
              </form>

              @if (loadingComments()) {
                <p class="text-xs text-slate-400 text-center py-4">Loading comments...</p>
              } @else if (comments().length === 0) {
                <p class="text-xs text-slate-400 text-center py-4">No comments yet. Start the discussion!</p>
              } @else {
                <div class="space-y-3">
                  @for (c of comments(); track c._id) {
                    <div class="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                      <div class="flex items-center justify-between mb-1">
                        <span class="text-xs font-semibold text-slate-900">{{ c.author?.name }}</span>
                        <span class="text-[11px] text-slate-400">{{ c.createdAt | date: 'short' }}</span>
                      </div>
                      <p class="text-sm text-slate-700">{{ c.content }}</p>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class TasksListComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private teamService = inject(TeamService);
  private commentService = inject(CommentService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  currentUser = this.authService.currentUser;
  tasks = signal<Task[]>([]);
  projects = signal<Project[]>([]);
  users = signal<UserWithStats[]>([]);
  loading = signal(true);
  showModal = signal(false);
  submitting = signal(false);
  editingTask = signal<Task | null>(null);

  // Filters
  statusFilter = signal('');
  priorityFilter = signal('');
  projectFilter = signal('');
  myTasksOnly = signal(false);
  searchQuery = signal('');

  // Comments modal
  activeTask = signal<Task | null>(null);
  comments = signal<Comment[]>([]);
  loadingComments = signal(false);
  postingComment = signal(false);
  newComment = '';

  hasActiveFilters = computed(() =>
    !!(this.statusFilter() || this.priorityFilter() || this.projectFilter() || this.searchQuery())
  );

  filteredTasks = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.tasks();
    return this.tasks().filter(t =>
      t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
    );
  });

  taskForm: FormGroup;

  constructor() {
    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      project: ['', Validators.required],
      assignedTo: [''],
      priority: ['medium'],
      status: ['todo'],
      dueDate: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadUsers();
    this.loadTasks();
  }

  loadProjects(): void {
    this.projectService.getAll().subscribe({
      next: (res) => { if (res.success && res.data) this.projects.set(res.data); }
    });
  }

  loadUsers(): void {
    this.teamService.getAllUsers().subscribe({
      next: (res) => { if (res.success && res.data) this.users.set(res.data); }
    });
  }

  loadTasks(): void {
    this.loading.set(true);
    const filters: any = {};
    if (this.statusFilter()) filters.status = this.statusFilter();
    if (this.priorityFilter()) filters.priority = this.priorityFilter();
    if (this.projectFilter()) filters.project = this.projectFilter();
    if (this.myTasksOnly()) filters.myTasks = true;

    this.taskService.getAll(filters).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.tasks.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('Failed to load tasks');
        this.loading.set(false);
      }
    });
  }

  setMyTasks(val: boolean): void {
    this.myTasksOnly.set(val);
    this.loadTasks();
  }

  onFilterChange(key: 'status' | 'priority' | 'project', value: string): void {
    if (key === 'status') this.statusFilter.set(value);
    else if (key === 'priority') this.priorityFilter.set(value);
    else this.projectFilter.set(value);
    this.loadTasks();
  }

  clearFilters(): void {
    this.statusFilter.set('');
    this.priorityFilter.set('');
    this.projectFilter.set('');
    this.searchQuery.set('');
    this.loadTasks();
  }

  isMemberRestrictedEdit(): boolean {
    const task = this.editingTask();
    const user = this.currentUser();
    if (!task || !user || isSuperAdminRole(user.role)) return false;
    const projectId = typeof task.project === 'string' ? task.project : task.project._id;
    const proj = this.projects().find(p => p._id === projectId);
    if (proj && (proj.projectRole === 'owner' || proj.projectRole === 'admin')) return false;
    return true;
  }

  canDeleteTask(task: Task): boolean {
    const user = this.currentUser();
    if (!user) return false;
    const creatorId = task.createdBy?._id || task.createdBy?.id;
    const projectId = typeof task.project === 'string' ? task.project : task.project._id;
    const proj = this.projects().find(p => p._id === projectId);
    return (
      isSuperAdminRole(user.role) ||
      proj?.projectRole === 'owner' ||
      proj?.projectRole === 'admin' ||
      creatorId === user.id
    );
  }

  openCreateModal(): void {
    this.editingTask.set(null);
    this.taskForm.enable();
    this.taskForm.reset({
      priority: 'medium',
      status: 'todo',
      project: this.projectFilter() || '',
      assignedTo: this.myTasksOnly() ? (this.currentUser()?.id || '') : ''
    });
    this.showModal.set(true);
  }

  editTask(task: Task): void {
    this.editingTask.set(task);
    this.taskForm.enable();
    this.taskForm.patchValue({
      title: task.title,
      description: task.description,
      project: typeof task.project === 'string' ? task.project : task.project._id,
      assignedTo: task.assignedTo?._id || task.assignedTo?.id || '',
      priority: task.priority,
      status: task.status,
      dueDate: new Date(task.dueDate).toISOString().split('T')[0]
    });

    if (this.isMemberRestrictedEdit()) {
      ['title', 'project', 'assignedTo', 'priority', 'dueDate'].forEach(ctrl => {
        this.taskForm.get(ctrl)?.disable();
      });
    }

    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.editingTask.set(null);
    this.taskForm.enable();
  }

  onSubmit(): void {
    if (this.taskForm.invalid) return;

    this.submitting.set(true);
    const task = this.editingTask();
    let payload: any;

    if (task && this.isMemberRestrictedEdit()) {
      payload = {
        status: this.taskForm.get('status')?.value,
        description: this.taskForm.get('description')?.value
      };
    } else {
      payload = { ...this.taskForm.getRawValue() };
      if (!payload.assignedTo) {
        if (task) payload.assignedTo = null;
        else delete payload.assignedTo;
      }
    }

    const request = task
      ? this.taskService.update(task._id, payload)
      : this.taskService.create(payload);

    request.subscribe({
      next: () => {
        this.submitting.set(false);
        this.toastService.success(task ? 'Task updated!' : 'Task created!');
        this.closeModal();
        this.loadTasks();
      },
      error: (error) => {
        this.submitting.set(false);
        this.toastService.error(error.error?.error || 'Operation failed');
      }
    });
  }

  quickStatusUpdate(task: Task, status: TaskStatus): void {
    this.taskService.updateStatus(task._id, status).subscribe({
      next: () => {
        task.status = status;
        this.toastService.success(`Moved to ${status.replace('-', ' ')}`);
      },
      error: (err) => {
        this.toastService.error(err.error?.error || 'Failed to update status');
        this.loadTasks();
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

  openCommentsModal(task: Task): void {
    this.activeTask.set(task);
    this.newComment = '';
    this.loadingComments.set(true);
    this.comments.set([]);
    this.commentService.getTaskComments(task._id).subscribe({
      next: (res) => {
        if (res.success && res.data) this.comments.set(res.data);
        this.loadingComments.set(false);
      },
      error: () => {
        this.toastService.error('Failed to load comments');
        this.loadingComments.set(false);
      }
    });
  }

  postComment(): void {
    const task = this.activeTask();
    const content = this.newComment.trim();
    if (!task || !content) return;

    this.postingComment.set(true);
    this.commentService.create(task._id, { content }).subscribe({
      next: (res) => {
        this.postingComment.set(false);
        this.newComment = '';
        if (res.success && res.data) {
          this.comments.update(list => [res.data!, ...list]);
        }
        this.toastService.success('Comment added');
      },
      error: (err) => {
        this.postingComment.set(false);
        this.toastService.error(err.error?.error || 'Failed to post comment');
      }
    });
  }

  isOverdue(task: Task): boolean {
    if (task.status === 'done') return false;
    return new Date(task.dueDate) < new Date();
  }

  getProjectName(project: any): string {
    return typeof project === 'string' ? project : project?.name || '—';
  }

  getInitials(name: string): string {
    return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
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

  getStatusSelectClass(status: string): string {
    const map: Record<string, string> = {
      todo: 'bg-slate-100 text-slate-700',
      'in-progress': 'bg-indigo-100 text-indigo-700',
      review: 'bg-amber-100 text-amber-700',
      done: 'bg-emerald-100 text-emerald-700'
    };
    return map[status] || 'bg-slate-100 text-slate-700';
  }
}
