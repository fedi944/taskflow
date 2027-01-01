import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          [class]="getToastClass(toast.type)"
          class="pointer-events-auto px-4 py-3 rounded-xl shadow-lg border flex items-center gap-3 min-w-[290px] max-w-sm animate-modal-in backdrop-blur-md"
        >
          <div [class]="getIconClass(toast.type)" class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
            @if (toast.type === 'success') {
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
              </svg>
            } @else if (toast.type === 'error') {
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            } @else if (toast.type === 'warning') {
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008zM10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              </svg>
            } @else {
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"/>
              </svg>
            }
          </div>
          <p class="flex-1 text-sm font-medium">{{ toast.message }}</p>
          <button
            (click)="toastService.remove(toast.id)"
            class="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-black/5 transition-colors"
            aria-label="Dismiss"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastComponent {
  toastService = inject(ToastService);

  getToastClass(type: string): string {
    switch (type) {
      case 'success':
        return 'bg-white/95 border-emerald-200 text-slate-800 shadow-emerald-500/10';
      case 'error':
        return 'bg-white/95 border-rose-200 text-slate-800 shadow-rose-500/10';
      case 'warning':
        return 'bg-white/95 border-amber-200 text-slate-800 shadow-amber-500/10';
      default:
        return 'bg-white/95 border-indigo-200 text-slate-800 shadow-indigo-500/10';
    }
  }

  getIconClass(type: string): string {
    switch (type) {
      case 'success':
        return 'bg-emerald-100 text-emerald-600';
      case 'error':
        return 'bg-rose-100 text-rose-600';
      case 'warning':
        return 'bg-amber-100 text-amber-600';
      default:
        return 'bg-indigo-100 text-indigo-600';
    }
  }
}
