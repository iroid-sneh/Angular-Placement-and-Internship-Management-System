import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-backdrop" *ngIf="open" (click)="cancel.emit()"></div>
    <div class="modal-card glass-panel" *ngIf="open">
      <div class="modal-header">
        <div>
          <h3 class="title">{{ title }}</h3>
          <p class="message">{{ message }}</p>
        </div>
        <button class="modal-close" type="button" (click)="cancel.emit()">×</button>
      </div>

      <div class="modal-actions">
        <button class="btn-secondary" type="button" (click)="cancel.emit()">{{ cancelLabel }}</button>
        <button class="btn-confirm" [ngClass]="danger ? 'danger' : 'primary'" type="button" (click)="confirm.emit()">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); z-index: 99; }
    .modal-card { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: min(92vw, 480px); z-index: 100; background: white; padding: 1.5rem; border-radius: 20px; box-shadow: var(--shadow-lg); }
    .modal-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; }
    .title { font-size: 1.2rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.4rem; }
    .message { color: var(--text-muted); line-height: 1.6; }
    .modal-close { font-size: 1.8rem; line-height: 1; color: var(--text-muted); }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; flex-wrap: wrap; }
    .btn-confirm { padding: 0.65rem 1.2rem; border-radius: 10px; color: white; font-weight: 600; }
    .btn-confirm.primary { background: var(--accent-primary); }
    .btn-confirm.danger { background: var(--danger); }
  `]
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Please confirm';
  @Input() message = '';
  @Input() confirmLabel = 'Confirm';
  @Input() cancelLabel = 'Cancel';
  @Input() danger = false;

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
