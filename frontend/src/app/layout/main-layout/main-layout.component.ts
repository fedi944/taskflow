import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { NavbarComponent } from '../navbar/navbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, NavbarComponent],
  template: `
    <div class="flex h-screen bg-slate-50 overflow-hidden">
      <app-sidebar class="block h-full shrink-0" [mobileOpen]="mobileMenuOpen()" (closeMobile)="mobileMenuOpen.set(false)" />

      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <app-navbar (toggleMobileMenu)="mobileMenuOpen.set(!mobileMenuOpen())" />
        <main class="flex-1 overflow-y-auto">
          <div class="max-w-[1440px] mx-auto">
            <router-outlet />
          </div>
        </main>
      </div>
    </div>
  `
})
export class MainLayoutComponent {
  mobileMenuOpen = signal(false);
}
