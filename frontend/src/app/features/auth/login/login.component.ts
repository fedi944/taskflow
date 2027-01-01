import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-6 sm:p-10 relative">
      <!-- Theme toggle -->
      <button
        type="button"
        (click)="themeService.toggle()"
        class="fixed top-5 right-5 p-2.5 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-600 hover:text-slate-900 transition-colors"
        [title]="themeService.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
        aria-label="Toggle theme"
      >
        @if (themeService.isDark()) {
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"/>
          </svg>
        } @else {
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"/>
          </svg>
        }
      </button>
      <div class="max-w-md w-full">
        <!-- Brand & Heading -->
        <div class="text-center mb-8">
          <a routerLink="/welcome" class="inline-flex items-center gap-2.5 mb-5 hover:opacity-90 transition-opacity">
            <div class="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
              <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <span class="text-xl font-bold text-slate-900 tracking-tight">TaskFlow</span>
          </a>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Welcome back</h1>
          <p class="text-slate-500 text-sm mt-2">Sign in to continue to your workspace</p>
        </div>

        <!-- Sign-in Card -->
        <div class="bg-white rounded-2xl shadow-lg shadow-slate-300/50 border border-slate-200 p-7 sm:p-8">
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
            <div>
              <label for="email" class="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 transition-all"
                placeholder="you@example.com"
              />
              @if (loginForm.get('email')?.touched && loginForm.get('email')?.errors) {
                <p class="mt-1.5 text-xs text-rose-600">Please enter a valid email address</p>
              }
            </div>

            <div>
              <label for="password" class="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 transition-all"
                placeholder="••••••••"
              />
              @if (loginForm.get('password')?.touched && loginForm.get('password')?.errors) {
                <p class="mt-1.5 text-xs text-rose-600">Password must be at least 6 characters</p>
              }
            </div>

            @if (errorMessage()) {
              <div class="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008zM10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                </svg>
                <span>{{ errorMessage() }}</span>
              </div>
            }

            <button
              type="submit"
              [disabled]="loading()"
              class="w-full bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-600/20"
            >
              {{ loading() ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <p class="mt-6 text-center text-sm text-slate-500">
            Don't have an account?
            <a routerLink="/auth/register" class="text-indigo-600 hover:text-indigo-700 font-semibold ml-1">
              Create one
            </a>
          </p>
        </div>

        <!-- Quick Demo Sign-In -->
        <div class="mt-5 bg-white border border-slate-200 rounded-2xl shadow-md shadow-slate-300/40 p-5">
          <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-3 text-center">Quick Demo Sign-In</p>
          <div class="grid grid-cols-2 gap-3">
            <button
              type="button"
              (click)="fillDemo('admin@taskflow.com', 'password123')"
              class="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-xl text-left transition-all"
            >
              <span class="block text-xs font-semibold text-slate-800">Admin Demo</span>
              <span class="block text-[11px] text-slate-500 truncate mt-0.5">admin&#64;taskflow.com</span>
            </button>
            <button
              type="button"
              (click)="fillDemo('john@taskflow.com', 'password123')"
              class="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-xl text-left transition-all"
            >
              <span class="block text-xs font-semibold text-slate-800">Member Demo</span>
              <span class="block text-[11px] text-slate-500 truncate mt-0.5">john&#64;taskflow.com</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  themeService = inject(ThemeService);

  loginForm: FormGroup;
  loading = signal(false);
  errorMessage = signal('');

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  fillDemo(email: string, password: string): void {
    this.loginForm.patchValue({ email, password });
    this.errorMessage.set('');
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.loading.set(false);
        this.toastService.success('Welcome back!');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.loading.set(false);
        const message = error.error?.error || 'Login failed. Please check your credentials.';
        this.errorMessage.set(message);
        this.toastService.error(message);
      }
    });
  }
}
