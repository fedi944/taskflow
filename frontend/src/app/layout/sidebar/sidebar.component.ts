import { Component, inject, input, output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { formatGlobalRole } from '../../models/user.model';

interface NavItem {
  path: string;
  label: string;
  icon: 'dashboard' | 'projects' | 'tasks' | 'kanban' | 'team';
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <!-- Mobile backdrop -->
    @if (mobileOpen()) {
      <div
        (click)="closeMobile.emit()"
        class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-30 lg:hidden animate-fade-in"
      ></div>
    }

    <aside
      [class]="
        'fixed inset-y-0 left-0 z-40 h-full lg:static lg:translate-x-0 flex flex-col bg-white text-slate-600 border-r border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 transition-all duration-300 ease-in-out ' +
        (isCollapsed() ? 'w-[76px] ' : 'w-64 ') +
        (mobileOpen() ? 'translate-x-0' : '-translate-x-full')
      "
    >
      <!-- Brand -->
      <div class="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <a routerLink="/dashboard" (click)="closeMobile.emit()" class="flex items-center gap-3 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm shrink-0">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          @if (!isCollapsed()) {
            <div class="truncate">
              <span class="text-lg font-bold text-slate-900 dark:text-white tracking-tight">TaskFlow</span>
              <span class="block text-[10px] font-medium text-indigo-600 dark:text-indigo-400 uppercase tracking-widest -mt-1">Workspace</span>
            </div>
          }
        </a>
        <button
          (click)="closeMobile.emit()"
          class="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
          aria-label="Close menu"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        @if (!isCollapsed()) {
          <p class="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Menu</p>
        }
        @for (item of navItems; track item.path) {
          <a
            [routerLink]="item.path"
            (click)="closeMobile.emit()"
            routerLinkActive="bg-indigo-600 text-white shadow-sm hover:bg-indigo-600 dark:bg-indigo-600 dark:text-white dark:hover:bg-indigo-600"
            [routerLinkActiveOptions]="{ exact: false }"
            class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/80 transition-all duration-150"
            [class.justify-center]="isCollapsed()"
            [title]="isCollapsed() ? item.label : ''"
          >
            @switch (item.icon) {
              @case ('dashboard') {
                <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/>
                </svg>
              }
              @case ('projects') {
                <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"/>
                </svg>
              }
              @case ('tasks') {
                <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              }
              @case ('kanban') {
                <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125z"/>
                </svg>
              }
              @case ('team') {
                <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/>
                </svg>
              }
            }
            @if (!isCollapsed()) {
              <span class="truncate">{{ item.label }}</span>
            }
          </a>
        }
      </nav>

      <!-- User + Collapse Footer -->
      <div class="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        @if (!isCollapsed() && currentUser()) {
          <div class="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 dark:bg-slate-800/70 dark:border-slate-700/70">
            <div class="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
              {{ getInitials() }}
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ currentUser()?.name }}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">{{ roleLabel() }}</p>
            </div>
          </div>
        }

        <button
          (click)="toggleSidebar()"
          class="hidden lg:flex w-full items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/80 rounded-xl transition-colors"
          [title]="isCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          @if (isCollapsed()) {
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
            </svg>
          } @else {
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"/>
            </svg>
            <span>Collapse</span>
          }
        </button>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  private authService = inject(AuthService);

  mobileOpen = input(false);
  closeMobile = output<void>();

  isCollapsed = signal(false);
  currentUser = this.authService.currentUser;

  navItems: NavItem[] = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/projects', label: 'Projects', icon: 'projects' },
    { path: '/tasks', label: 'Tasks', icon: 'tasks' },
    { path: '/kanban', label: 'Kanban Board', icon: 'kanban' },
    { path: '/team', label: 'Team', icon: 'team' }
  ];

  toggleSidebar(): void {
    this.isCollapsed.update(v => !v);
  }

  roleLabel(): string {
    return formatGlobalRole(this.currentUser()?.role);
  }

  getInitials(): string {
    const name = this.currentUser()?.name || '';
    return name
      .split(' ')
      .filter(Boolean)
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
}
