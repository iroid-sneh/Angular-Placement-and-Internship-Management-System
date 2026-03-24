import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="glass-panel auth-card">
        <h2 class="page-title text-center">Login</h2>
        <p class="page-subtitle text-center">Placement Management System</p>

        <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

        <form (ngSubmit)="onLogin()">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" class="form-control" [(ngModel)]="email" name="email" placeholder="Enter your email" required pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}">
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" [(ngModel)]="password" name="password" placeholder="Enter your password" required>
          </div>
          <div class="text-right mb-3">
            <a routerLink="/forgot-password" class="link-muted">Forgot Password?</a>
          </div>
          <button type="submit" class="btn-primary w-full mt-4" [disabled]="loading">
            {{ loading ? 'Logging in...' : 'Sign In' }}
          </button>
        </form>

        <div class="auth-footer text-center mt-4">
          <p>Don't have an account? <a routerLink="/register" class="link-primary">Register here</a></p>
          <p class="mt-2">Are you an Admin? <a routerLink="/admin/login" class="link-primary">Login here</a></p>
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
      max-width: 420px;
      padding: 2.5rem;
    }
    .text-center { text-align: center; }
    .w-full { width: 100%; }
    .mt-4 { margin-top: 1.5rem; }
    
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 20px; font-size: 0.9rem; }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }
    
    .auth-footer { color: var(--text-muted); font-size: 0.9rem; }
    .link-primary { color: var(--accent-primary); font-weight: 500; }
    .link-primary:hover { color: var(--accent-hover); text-decoration: underline; }

    .text-right { text-align: right; }
    .mb-3 { margin-bottom: 1rem; }
    .link-muted { color: var(--text-muted); font-size: 0.85rem; transition: color 0.3s; }
    .link-muted:hover { color: var(--accent-primary); }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  errorMsg = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {
    if (this.authService.isLoggedIn()) {
      this.redirectToDashboard();
    }
  }

  onLogin(): void {
    if (!this.email?.trim() || !this.password) {
      this.errorMsg = 'Please fill all fields';
      return;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(this.email)) {
      this.errorMsg = 'Please enter a valid email address';
      return;
    }
    this.email = this.email.trim().toLowerCase();
    this.loading = true;
    this.errorMsg = '';
    this.authService.login(this.email, this.password).subscribe({
      next: (res) => {
        if (res.user.role === 'admin') {
          this.authService.logout();
          this.loading = false;
          this.errorMsg = 'Invalid credentials';
          return;
        }
        this.loading = false;
        this.redirectToDashboard();
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Login failed';
      }
    });
  }

  private redirectToDashboard(): void {
    const role = this.authService.getRole();
    if (role === 'admin') this.router.navigate(['/admin/dashboard']);
    else if (role === 'student') this.router.navigate(['/student/dashboard']);
    else if (role === 'company') this.router.navigate(['/company/dashboard']);
  }
}
