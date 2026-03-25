import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="glass-panel auth-card">
        <h2 class="page-title text-center">Forgot Password</h2>
        <p class="page-subtitle text-center">Reset your account access</p>

        <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>
        <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>

        <!-- Step 1: Email -->
        <form *ngIf="step === 1" (ngSubmit)="sendOTP()">
          <div class="form-group">
            <label class="form-label">Registered Email</label>
            <input type="email" class="form-control" [(ngModel)]="email" name="email" placeholder="Enter your email" required pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}">
            <small class="text-muted mt-1 d-block">We will log an OTP to the server console for this email.</small>
          </div>
          <button type="submit" class="btn-primary w-full mt-4" [disabled]="loading">
            {{ loading ? 'Processing...' : 'Send OTP' }}
          </button>
        </form>

        <!-- Step 2: OTP -->
        <form *ngIf="step === 2" (ngSubmit)="verifyOTP()">
          <div class="form-group">
            <label class="form-label">Enter 6-digit OTP</label>
            <input type="text" class="form-control" [(ngModel)]="otp" name="otp" placeholder="Enter OTP from console" required maxlength="6" minlength="6">
          </div>
          <button type="submit" class="btn-primary w-full mt-4" [disabled]="loading">
            {{ loading ? 'Verifying...' : 'Verify OTP' }}
          </button>
          <button type="button" class="btn-link w-full mt-2" (click)="step = 1">Back to Email</button>
        </form>

        <!-- Step 3: New Password -->
        <form *ngIf="step === 3" (ngSubmit)="resetPassword()">
          <div class="form-group">
            <label class="form-label">New Password</label>
            <input type="password" class="form-control" [(ngModel)]="newPassword" name="newPassword" placeholder="Minimum 6 characters" required minlength="6">
          </div>
          <div class="form-group">
            <label class="form-label">Confirm New Password</label>
            <input type="password" class="form-control" [(ngModel)]="confirmPassword" name="confirmPassword" placeholder="Confirm your new password" required>
          </div>
          <button type="submit" class="btn-primary w-full mt-4" [disabled]="loading">
            {{ loading ? 'Resetting...' : 'Update Password' }}
          </button>
        </form>

        <div class="auth-footer text-center mt-4">
          <p>Back to <a routerLink="/login" class="link-primary">Login</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 2rem;
    }
    .auth-card {
      width: 100%;
      max-width: 450px;
      padding: 2.5rem;
    }
    .text-center { text-align: center; }
    .w-full { width: 100%; }
    .mt-4 { margin-top: 1.5rem; }
    .mt-1 { margin-top: 0.25rem; }
    .d-block { display: block; }
    
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 20px; font-size: 0.9rem; }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }
    .success { background: rgba(34, 197, 94, 0.1); color: #22c55e; border: 1px solid rgba(34, 197, 94, 0.3); }
    
    .auth-footer { color: var(--text-muted); font-size: 0.9rem; }
    .link-primary { color: var(--accent-primary); font-weight: 500; }
    .link-primary:hover { color: var(--accent-hover); text-decoration: underline; }
    .text-muted { color: var(--text-muted); font-size: 0.8rem; }

    .btn-link {
      background: none;
      border: none;
      color: var(--accent-primary);
      cursor: pointer;
      font-size: 0.9rem;
    }
    .btn-link:hover { text-decoration: underline; }
  `]
})
export class ForgotPasswordComponent {
  step = 1;
  email = '';
  otp = '';
  newPassword = '';
  confirmPassword = '';
  
  errorMsg = '';
  successMsg = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  sendOTP(): void {
    if (!this.email?.trim()) {
      this.errorMsg = 'Please enter your email';
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    this.successMsg = '';
    
    this.authService.forgotPassword(this.email.trim().toLowerCase()).subscribe({
      next: (res) => {
        this.loading = false;
        this.successMsg = res.message;
        this.step = 2;
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Failed to send OTP';
      }
    });
  }

  verifyOTP(): void {
    if (!this.otp || this.otp.length !== 6) {
      this.errorMsg = 'Please enter a valid 6-digit OTP';
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    
    this.authService.verifyOtp(this.email.trim().toLowerCase(), this.otp).subscribe({
      next: (res) => {
        this.loading = false;
        this.successMsg = res.message;
        this.step = 3;
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Invalid or expired OTP';
      }
    });
  }

  resetPassword(): void {
    if (this.newPassword.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters';
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      this.errorMsg = 'Passwords do not match';
      return;
    }
    
    this.loading = true;
    this.errorMsg = '';
    
    const data = {
      email: this.email.trim().toLowerCase(),
      otp: this.otp,
      newPassword: this.newPassword
    };

    this.authService.resetPassword(data).subscribe({
      next: (res) => {
        this.loading = false;
        this.successMsg = 'Password updated successfully! Redirecting to login...';
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Failed to reset password';
      }
    });
  }
}
