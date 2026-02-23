import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="toast.type" (click)="toastService.remove(toast.id)">
          <span class="icon">
            @if (toast.type === 'success') { ✅ }
            @else if (toast.type === 'error') { ❌ }
            @else { ℹ️ }
          </span>
          <span class="message">{{ toast.message }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed; top: 20px; right: 20px; z-index: 9999;
      display: flex; flex-direction: column; gap: 10px;
      pointer-events: none; /* Permite hacer clic a través del contenedor */
    }
    .toast {
      pointer-events: auto;
      min-width: 280px; padding: 16px; border-radius: 12px;
      background: var(--bg-card, #fff); 
      border: 1px solid var(--border-color, #eee);
      color: var(--text-main, #333);
      box-shadow: 0 10px 30px rgba(0,0,0,0.15);
      display: flex; align-items: center; gap: 12px;
      animation: slideIn 0.3s cubic-bezier(0.2, 0, 0.2, 1);
      cursor: pointer;
      backdrop-filter: blur(10px);
    }
    .toast.success { border-left: 4px solid #22c55e; }
    .toast.error { border-left: 4px solid #ef4444; }
    .toast.info { border-left: 4px solid #3b82f6; }
    @keyframes slideIn {
      from { opacity: 0; transform: translateX(50px) scale(0.9); }
      to { opacity: 1; transform: translateX(0) scale(1); }
    }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);
}