import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { TaskService } from '../../core/services/task.service';
import { ProjectService } from '../../core/services/project.service';
import { CommentService } from '../../core/services/comment.service';
import { ToastService } from '../../core/services/toast.service';
import { Task, TaskStatus } from '../../models/task.model';
import { Project } from '../../models/project.model';
import { Comment } from '../../models/comment.model';

interface KanbanColumn {
  id: TaskStatus;
  title: string;
  dotColor: string;
  headerBg: string;
  tasks: Task[];
}

@Component({
  selector: 'app-kanban',
  standalone: true,
  imports: [DragDropModule, DatePipe, ReactiveFormsModule, FormsModule],
  template: `
    <div class="p-4 sm:p-6 lg:p-8 flex flex-col h-[calc(100vh-4rem)] space-y-5">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Kanban Board</h1>
          <p class="text-sm text-slate-500 mt-1">Drag cards across columns to update task progress.</p>
        </div>

        <div class="flex items-center gap-2.5">
          <select
            [value]="selectedProject()"
            (change)="onProjectChange($any($event.target).value)"
            class="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 shadow-xs"
          >
            <option value="">All Projects</option>
            @for (project of projects(); track project._id) {
              <option [value]="project._id">{{ project.name }}</option>
            }
          </select>

          <button
            (click)="openQuickCreate('todo')"
            class="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-600/20"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
            </svg>
            Add Task
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
          @for (i of [1,2,3,4]; track i) {
            <div class="bg-slate-200/50 rounded-2xl p-4 animate-pulse"></div>
          }
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1 min-h-0">
          @for (column of columns; track column.id) {
            <div class="bg-slate-100/90 border border-slate-200/70 rounded-2xl p-3 flex flex-col min-h-[280px] overflow-hidden">
              <!-- Column header -->
              <div class="flex items-center justify-between px-2 py-2 mb-2 shrink-0">
                <div class="flex items-center gap-2">
                  <span [class]="column.dotColor" class="w-2.5 h-2.5 rounded-full"></span>
                  <h3 class="text-sm font-semibold text-slate-800">{{ column.title }}</h3>
                  <span class="px-2 py-0.5 text-[11px] font-bold text-slate-600 bg-white rounded-full shadow-xs">
                    {{ column.tasks.length }}
                  </span>
                </div>
                <button
                  (click)="openQuickCreate(column.id)"
                  class="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-white transition-colors"
                  [title]="'Add task to ' + column.title"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
                  </svg>
                </button>
              </div>

              <!-- Drop Zone -->
              <div
                cdkDropList
                [id]="column.id"
                [cdkDropListData]="column.tasks"
                [cdkDropListConnectedTo]="connectedLists"
                (cdkDropListDropped)="onDrop($event)"
                class="flex-1 space-y-2.5 overflow-y-auto px-0.5 pb-2 min-h-[120px]"
              >
                @for (task of column.tasks; track task._id) {
                  <div
                    cdkDrag
                    (click)="openTaskDetail(task)"
                    class="bg-white rounded-xl border border-slate-200/80 p-4 cursor-grab active:cursor-grabbing hover:border-indigo-300 hover:shadow-md hover:shadow-slate-200/70 transition-all group"
                  >
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <span [class]="getPriorityClass(task.priority)" class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                        {{ task.priority }}
                      </span>
                      <span class="text-[11px] text-slate-400 truncate max-w-[120px]">
                        {{ getProjectName(task.project) }}
                      </span>
                    </div>

                    <h4 class="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors mb-1.5 leading-snug">
                      {{ task.title }}
                    </h4>
                    <p class="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">{{ task.description }}</p>

                    <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div class="flex items-center gap-1.5 text-[11px]" [class]="isOverdue(task) ? 'text-rose-600 font-semibold' : 'text-slate-500'">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"/>
                        </svg>
                        {{ task.dueDate | date: 'MMM d' }}
                      </div>

                      @if (task.assignedTo) {
                        <div
                          class="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-[10px] font-semibold ring-2 ring-white"
                          [title]="task.assignedTo.name"
                        >
                          {{ getInitials(task.assignedTo.name) }}
                        </div>
                      }
                    </div>
                  </div>
                }

                @if (column.tasks.length === 0) {
                  <div class="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-400">
                    Drop tasks here
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>

    <!-- Quick Create Modal -->
    @if (showCreateModal()) {
      <div (click)="showCreateModal.set(false)" class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
        <div (click)="$event.stopPropagation()" class="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full animate-modal-in">
          <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <h2 class="text-lg font-semibold text-slate-900">New Task</h2>
            <button (click)="showCreateModal.set(false)" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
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
              <textarea formControlName="description" rows="2" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" placeholder="Short description"></textarea>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Project</label>
                <select formControlName="project" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                  <option value="">Select project</option>
                  @for (p of projects(); track p._id) {
                    <option [value]="p._id">{{ p.name }}</option>
                  }
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Priority</label>
                <select formControlName="priority" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Column</label>
                <select formControlName="status" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                  <option value="todo">To Do</option>
                  <option value="in-progress">In Progress</option>
                  <option value="review">In Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-700 mb-1.5">Due Date</label>
                <input type="date" formControlName="dueDate" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30" />
              </div>
            </div>
            <div class="flex gap-3 pt-4 border-t border-slate-100">
              <button type="button" (click)="showCreateModal.set(false)" class="flex-1 px-4 py-2.5 text-sm font-medium border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50">Cancel</button>
              <button type="submit" [disabled]="taskForm.invalid || submitting()" class="flex-1 px-4 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                {{ submitting() ? 'Creating...' : 'Create Task' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- Task Detail & Comments Modal -->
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
          <div class="p-6 overflow-y-auto space-y-5 flex-1">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Description</p>
              <p class="text-sm text-slate-700 leading-relaxed">{{ activeTask()!.description }}</p>
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Comments ({{ comments().length }})</p>
              <form (ngSubmit)="postComment()" class="flex gap-2 mb-4">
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
              @if (comments().length === 0) {
                <p class="text-xs text-slate-400 text-center py-3">No comments yet.</p>
              } @else {
                <div class="space-y-2.5">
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
export class KanbanComponent implements OnInit {
  private taskService = inject(TaskService);
  private projectService = inject(ProjectService);
  private commentService = inject(CommentService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  projects = signal<Project[]>([]);
  loading = signal(true);
  selectedProject = signal<string>('');
  showCreateModal = signal(false);
  submitting = signal(false);

  activeTask = signal<Task | null>(null);
  comments = signal<Comment[]>([]);
  postingComment = signal(false);
  newComment = '';

  columns: KanbanColumn[] = [
    { id: 'todo', title: 'To Do', dotColor: 'bg-slate-400', headerBg: 'bg-slate-100', tasks: [] },
    { id: 'in-progress', title: 'In Progress', dotColor: 'bg-indigo-500', headerBg: 'bg-indigo-50', tasks: [] },
    { id: 'review', title: 'In Review', dotColor: 'bg-amber-500', headerBg: 'bg-amber-50', tasks: [] },
    { id: 'done', title: 'Done', dotColor: 'bg-emerald-500', headerBg: 'bg-emerald-50', tasks: [] }
  ];

  connectedLists = this.columns.map(c => c.id);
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
      next: (res) => {
        if (res.success && res.data) this.projects.set(res.data);
      }
    });
  }

  loadTasks(): void {
    this.loading.set(true);
    const filters = this.selectedProject() ? { project: this.selectedProject() } : {};

    this.taskService.getAll(filters).subscribe({
      next: (response) => {
        const allTasks = response.success && response.data ? response.data : [];
        this.columns.forEach(col => {
          col.tasks = allTasks.filter(t => t.status === col.id);
        });
        this.loading.set(false);
      },
      error: () => {
        this.toastService.error('Failed to load board');
        this.loading.set(false);
      }
    });
  }

  onProjectChange(projectId: string): void {
    this.selectedProject.set(projectId);
    this.loadTasks();
  }

  onDrop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    const task = event.previousContainer.data[event.previousIndex];
    const newStatus = event.container.id as TaskStatus;
    const oldStatus = task.status;

    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );
    task.status = newStatus;

    this.taskService.updateStatus(task._id, newStatus).subscribe({
      next: () => {
        this.toastService.success(`Moved to ${newStatus.replace('-', ' ')}`);
      },
      error: () => {
        task.status = oldStatus;
        this.toastService.error('Failed to update task status');
        this.loadTasks();
      }
    });
  }

  openQuickCreate(status: TaskStatus): void {
    this.taskForm.reset({
      priority: 'medium',
      status,
      project: this.selectedProject() || (this.projects()[0]?._id ?? '')
    });
    this.showCreateModal.set(true);
  }

  createTask(): void {
    if (this.taskForm.invalid) return;
    this.submitting.set(true);
    this.taskService.create(this.taskForm.value).subscribe({
      next: () => {
        this.submitting.set(false);
        this.showCreateModal.set(false);
        this.toastService.success('Task added to board!');
        this.loadTasks();
      },
      error: (err) => {
        this.submitting.set(false);
        this.toastService.error(err.error?.error || 'Failed to create task');
      }
    });
  }

  openTaskDetail(task: Task): void {
    this.activeTask.set(task);
    this.newComment = '';
    this.comments.set([]);
    this.commentService.getTaskComments(task._id).subscribe({
      next: (res) => {
        if (res.success && res.data) this.comments.set(res.data);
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
        this.toastService.success('Comment posted');
      },
      error: (err) => {
        this.postingComment.set(false);
        this.toastService.error(err.error?.error || 'Failed to post comment');
      }
    });
  }

  isOverdue(task: Task): boolean {
    return task.status !== 'done' && new Date(task.dueDate) < new Date();
  }

  getProjectName(project: any): string {
    return typeof project === 'string' ? '' : project?.name || '';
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

  getInitials(name: string): string {
    return name.split(' ').filter(Boolean).map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
}
