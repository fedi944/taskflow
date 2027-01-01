import { Component, inject, OnInit, signal } from '@angular/core';
import { TeamService } from '../../core/services/team.service';
import { UserWithStats } from '../../models/user.model';

@Component({
  selector: 'app-team',
  standalone: true,
  template: `
    <div class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold text-gray-900">Team Members</h1>
      </div>

      @if (loading()) {
        <div class="text-center py-12">
          <p class="text-gray-600">Loading team members...</p>
        </div>
      } @else {
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          @for (member of members(); track member.id) {
            <div class="bg-white rounded-lg border border-gray-200 p-6">
              <div class="flex items-start gap-4">
                <div class="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                  {{ getInitials(member.name) }}
                </div>
                
                <div class="flex-1 min-w-0">
                  <h3 class="text-lg font-semibold text-gray-900 truncate">{{ member.name }}</h3>
                  <p class="text-sm text-gray-600 truncate">{{ member.email }}</p>
                  <span [class]="getRoleClass(member.role)" class="inline-block mt-2 text-xs font-medium px-2 py-1 rounded">
                    {{ member.role }}
                  </span>
                </div>
              </div>

              <div class="mt-6 pt-6 border-t border-gray-100">
                <div class="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p class="text-2xl font-bold text-blue-600">{{ member.stats.assignedTasks }}</p>
                    <p class="text-xs text-gray-600 mt-1">Active Tasks</p>
                  </div>
                  <div>
                    <p class="text-2xl font-bold text-green-600">{{ member.stats.completedTasks }}</p>
                    <p class="text-xs text-gray-600 mt-1">Completed</p>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class TeamComponent implements OnInit {
  private teamService = inject(TeamService);

  members = signal<UserWithStats[]>([]);
  loading = signal(true);

  ngOnInit(): void {
    this.loadTeam();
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
      error: () => this.loading.set(false)
    });
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getRoleClass(role: string): string {
    return role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700';
  }
}
