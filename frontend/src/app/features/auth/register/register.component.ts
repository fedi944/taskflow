import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-register',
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
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight">Create your account</h1>
          <p class="text-slate-500 text-sm mt-2">Get started with TaskFlow in seconds</p>
        </div>

        <!-- Register Card -->
        <div class="bg-white rounded-2xl shadow-lg shadow-slate-300/50 border border-slate-200 p-7 sm:p-8">
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label for="name" class="block text-sm font-medium text-slate-700 mb-1.5">Full name</label>
              <input
                id="name"
                type="text"
                formControlName="name"
                class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 transition-all"
                placeholder="Jane Doe"
              />
              @if (registerForm.get('name')?.touched && registerForm.get('name')?.errors) {
                <p class="mt-1.5 text-xs text-rose-600">Full name is required</p>
              }
            </div>

            <div>
              <label for="email" class="block text-sm font-medium text-slate-700 mb-1.5">Email address</label>
              <input
                id="email"
                type="email"
                formControlName="email"
                class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 transition-all"
                placeholder="you@example.com"
              />
              @if (registerForm.get('email')?.touched && registerForm.get('email')?.errors) {
                <p class="mt-1.5 text-xs text-rose-600">Please enter a valid email address</p>
              }
            </div>

            <div>
              <label for="password" class="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <input
                id="password"
                type="password"
                formControlName="password"
                class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 transition-all"
                placeholder="At least 6 characters"
              />
              @if (registerForm.get('password')?.touched && registerForm.get('password')?.errors) {
                <p class="mt-1.5 text-xs text-rose-600">Password must be at least 6 characters</p>
              }
            </div>

            <div>
              <label for="role" class="block text-sm font-medium text-slate-700 mb-1.5">Role</label>
              <select
                id="role"
                formControlName="role"
                class="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 transition-all"
              >
                <option value="member">Member — Collaborate on assigned projects</option>
                <option value="admin">Admin — Create & manage projects and teams</option>
              </select>
            </div>

            @if (errorMessage()) {
              <div class="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm">
                {{ errorMessage() }}
              </div>
            }

            <button
              type="submit"
              [disabled]="loading()"
              class="w-full bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-600/20 mt-2"
            >
              {{ loading() ? 'Creating account...' : 'Create Account' }}
            </button>
          </form>

          <p class="mt-6 text-center text-sm text-slate-500">
            Already have an account?
            <a routerLink="/auth/login" class="text-indigo-600 hover:text-indigo-700 font-semibold ml-1">
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  themeService = inject(ThemeService);

  registerForm: FormGroup;
  loading = signal(false);
  errorMessage = signal('');

  constructor() {
    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['member', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        this.loading.set(false);
        this.toastService.success('Account created successfully!');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.loading.set(false);
        const message = error.error?.error || 'Registration failed. Please try again.';
        this.errorMessage.set(message);
        this.toastService.error(message);
      }
    });
  }
}
