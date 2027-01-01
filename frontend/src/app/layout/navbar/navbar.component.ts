import { Component, ElementRef, HostListener, inject, OnInit, output, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { ThemeService } from '../../core/services/theme.service';
import { Activity } from '../../models/activity.model';
import { formatGlobalRole, isSuperAdminRole } from '../../models/user.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <header class="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shrink-0 transition-colors">
      <div class="flex items-center gap-3 min-w-0">
        <!-- Mobile menu button -->
        <button
          (click)="toggleMobileMenu.emit()"
          class="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Open menu"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"/>
          </svg>
        </button>

        <nav class="flex items-center gap-2 text-sm min-w-0" aria-label="Breadcrumb">
          <a routerLink="/dashboard" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-medium transition-colors hidden sm:inline">
            Workspace
          </a>
          <span class="text-slate-300 dark:text-slate-600 hidden sm:inline">/</span>
          <span class="font-medium text-slate-600 dark:text-slate-300 truncate">{{ pageTitle() }}</span>
        </nav>
      </div>

      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Quick link to Kanban -->
        <a
          routerLink="/kanban"
          class="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125z"/>
          </svg>
          Board
        </a>

        <!-- Theme Toggle -->
        <button
          (click)="themeService.toggle()"
          class="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
          [title]="themeService.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
          aria-label="Toggle theme"
        >
          @if (themeService.isDark()) {
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"/>
            </svg>
          } @else {
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"/>
            </svg>
          }
        </button>

        <!-- Notifications -->
        <div class="relative">
          <button
            (click)="toggleNotifications()"
            class="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors relative"
            aria-label="Recent activity"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"/>
            </svg>
            @if (recentActivities().length > 0) {
              <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 ring-2 ring-white"></span>
            }
          </button>

          @if (showNotifications()) {
            <div class="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-2 z-50 animate-modal-in">
              <div class="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                <p class="text-sm font-semibold text-slate-900">Recent Activity</p>
                <a routerLink="/dashboard" (click)="showNotifications.set(false)" class="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                  View all
                </a>
              </div>
              <div class="max-h-72 overflow-y-auto divide-y divide-slate-50">
                @if (recentActivities().length === 0) {
                  <p class="px-4 py-6 text-center text-sm text-slate-500">No recent activity</p>
                } @else {
                  @for (act of recentActivities().slice(0, 6); track act._id) {
                    <div class="px-4 py-3 hover:bg-slate-50 transition-colors">
                      <p class="text-xs text-slate-800 leading-relaxed">{{ act.description }}</p>
                      <p class="text-[11px] text-slate-400 mt-1">{{ act.createdAt | date: 'short' }}</p>
                    </div>
                  }
                }
              </div>
            </div>
          }
        </div>

        <div class="h-6 w-px bg-slate-200 hidden sm:block"></div>

        <!-- Profile menu -->
        <div class="relative">
          <button
            (click)="toggleProfileMenu()"
            class="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <div class="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold text-xs shadow-sm">
              {{ getInitials() }}
            </div>
            <div class="text-left hidden md:block">
              <p class="text-sm font-medium text-slate-900 leading-tight">{{ currentUser()?.name }}</p>
              <p class="text-[11px] text-slate-500 leading-tight">{{ roleLabel() }}</p>
            </div>
            <svg class="w-4 h-4 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/>
            </svg>
          </button>

          @if (showProfileMenu()) {
            <div class="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-2 z-50 animate-modal-in">
              <div class="px-4 py-3 border-b border-slate-100">
                <p class="text-sm font-semibold text-slate-900 truncate">{{ currentUser()?.name }}</p>
                <p class="text-xs text-slate-500 mt-0.5 truncate">{{ currentUser()?.email }}</p>
                <span class="inline-block mt-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full"
                  [class]="isSuperAdmin() ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'">
                  {{ roleLabel() }}
                </span>
              </div>
              <div class="py-1">
                <a routerLink="/tasks" (click)="showProfileMenu.set(false)" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  My Tasks
                </a>
                <a routerLink="/projects" (click)="showProfileMenu.set(false)" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                  <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z"/>
                  </svg>
                  Projects
                </a>
              </div>
              <div class="pt-1 border-t border-slate-100">
                <button
                  (click)="logout()"
                  class="w-full flex items-center gap-3 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"/>
                  </svg>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          }
        </div>
      </div>
    </header>
  `
})
export class NavbarComponent implements OnInit {
  private authService = inject(AuthService);
  private dashboardService = inject(DashboardService);
  themeService = inject(ThemeService);
  private router = inject(Router);
  private elRef = inject(ElementRef);

  toggleMobileMenu = output<void>();

  currentUser = this.authService.currentUser;
  showProfileMenu = signal(false);
  showNotifications = signal(false);
  pageTitle = signal('Dashboard');
  recentActivities = signal<Activity[]>([]);

  ngOnInit(): void {
    this.updateTitle(this.router.url);
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => {
        this.updateTitle(e.urlAfterRedirects || e.url);
      });
    this.loadActivities();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(event.target)) {
      this.showProfileMenu.set(false);
      this.showNotifications.set(false);
    }
  }

  private updateTitle(url: string): void {
    if (url.startsWith('/dashboard')) this.pageTitle.set('Dashboard');
    else if (url.startsWith('/projects/')) this.pageTitle.set('Project Details');
    else if (url.startsWith('/projects')) this.pageTitle.set('Projects');
    else if (url.startsWith('/tasks')) this.pageTitle.set('Tasks');
    else if (url.startsWith('/kanban')) this.pageTitle.set('Kanban Board');
    else if (url.startsWith('/team')) this.pageTitle.set('Team');
    else this.pageTitle.set('TaskFlow');
  }

  private loadActivities(): void {
    this.dashboardService.getStats().subscribe({
      next: res => {
        if (res.success && res.data?.recentActivity) {
          this.recentActivities.set(res.data.recentActivity);
        }
      },
      error: () => {}
    });
  }

  toggleProfileMenu(): void {
    this.showNotifications.set(false);
    this.showProfileMenu.update(v => !v);
  }

  toggleNotifications(): void {
    this.showProfileMenu.set(false);
    const next = !this.showNotifications();
    this.showNotifications.set(next);
    if (next) {
      this.loadActivities();
    }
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

  isSuperAdmin(): boolean {
    return isSuperAdminRole(this.currentUser()?.role);
  }

  roleLabel(): string {
    return formatGlobalRole(this.currentUser()?.role);
  }

  logout(): void {
    this.showProfileMenu.set(false);
    this.authService.logout();
  }
}
