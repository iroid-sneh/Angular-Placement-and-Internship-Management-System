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
    <div class="auth-container">
      <div class="auth-card">
        <h2>Login</h2>
        <p class="subtitle">Placement Management System</p>

        <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

        <form (ngSubmit)="onLogin()">
          <div class="form-group">
            <label>Email</label>
            <input type="email" [(ngModel)]="email" name="email" placeholder="Enter your email" required pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}">
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="password" name="password" placeholder="Enter your password" required>
          </div>
          <button type="submit" class="btn btn-primary" [disabled]="loading">
            {{ loading ? 'Logging in...' : 'Login' }}
          </button>
        </form>

        <p class="auth-link">Don't have an account? <a routerLink="/register">Register here</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
    }
    .auth-card {
      background: #fff;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      width: 100%;
      max-width: 420px;
    }
    h2 {
      text-align: center;
      color: #2c3e50;
      margin: 0 0 5px;
      font-size: 28px;
    }
    .subtitle {
      text-align: center;
      color: #7f8c8d;
      margin: 0 0 25px;
      font-size: 14px;
    }
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 15px; }
    .error { background: #f8d7da; color: #721c24; }
    .form-group {
      margin-bottom: 18px;
    }
    .form-group label {
      display: block;
      font-weight: 600;
      margin-bottom: 6px;
      color: #555;
    }
    .form-group input {
      width: 100%;
      padding: 10px 14px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
      box-sizing: border-box;
    }
    .form-group input:focus {
      outline: none;
      border-color: #3498db;
      box-shadow: 0 0 0 3px rgba(52,152,219,0.1);
    }
    .btn {
      width: 100%;
      padding: 12px;
      border: none;
      border-radius: 6px;
      font-size: 16px;
      cursor: pointer;
      font-weight: 600;
    }
    .btn-primary { background: #3498db; color: #fff; }
    .btn-primary:hover { background: #2980b9; }
    .btn-primary:disabled { background: #95a5a6; cursor: not-allowed; }
    .auth-link {
      text-align: center;
      margin-top: 20px;
      color: #7f8c8d;
    }
    .auth-link a { color: #3498db; text-decoration: none; font-weight: 600; }
    .auth-link a:hover { text-decoration: underline; }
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
      next: () => {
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
    if (role === 'admin') this.router.navigate(['/admin']);
    else if (role === 'student') this.router.navigate(['/student']);
    else if (role === 'company') this.router.navigate(['/company']);
  }
}
