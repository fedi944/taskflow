import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside [class]="isCollapsed() ? 'w-20' : 'w-64'" class="bg-white border-r border-gray-200 flex flex-col transition-all duration-300">
      <div class="p-6 border-b border-gray-200">
        <div class="flex items-center gap-3">
          @if (!isCollapsed()) {
            <h1 class="text-xl font-bold text-gray-900">TaskFlow</h1>
          } @else {
            <span class="text-xl font-bold text-blue-600">TF</span>
          }
        </div>
      </div>

      <nav class="flex-1 p-4 space-y-1">
        @for (item of navItems; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-blue-50 text-blue-600"
            [routerLinkActiveOptions]="{exact: false}"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            [title]="item.label"
          >
            <span class="text-xl" [innerHTML]="item.icon"></span>
            @if (!isCollapsed()) {
              <span class="font-medium">{{ item.label }}</span>
            }
          </a>
        }
      </nav>

      <div class="p-4 border-t border-gray-200">
        <button
          (click)="toggleSidebar()"
          class="w-full flex items-center justify-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          @if (isCollapsed()) {
            <span class="text-xl">→</span>
          } @else {
            <span>←</span>
            <span class="text-sm">Collapse</span>
          }
        </button>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  private authService = inject(AuthService);
  
  isCollapsed = signal(false);
  currentUser = this.authService.currentUser;

  navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/projects', label: 'Projects', icon: '📁' },
    { path: '/tasks', label: 'My Tasks', icon: '✓' },
    { path: '/kanban', label: 'Kanban Board', icon: '📋' },
    { path: '/team', label: 'Team', icon: '👥' },
  ];

  toggleSidebar(): void {
    this.isCollapsed.update(v => !v);
  }
}
