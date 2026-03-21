import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Register</h2>
        <p class="subtitle">Create your account</p>

        <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

        <form (ngSubmit)="onRegister()">
          <div class="form-group">
            <label>Role</label>
            <select [(ngModel)]="role" name="role" (ngModelChange)="onRoleChange()" required>
              <option value="">Select Role</option>
              <option value="student">Student</option>
              <option value="company">Company</option>
            </select>
          </div>

          <div class="form-group">
            <label>Email</label>
            <input type="email" [(ngModel)]="email" name="email" placeholder="Enter email" required pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}">
          </div>

          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="password" name="password" placeholder="Enter password" required>
          </div>

          <!-- Student Fields -->
          <ng-container *ngIf="role === 'student'">
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" [(ngModel)]="name" name="name" placeholder="Enter full name" required>
            </div>
            <div class="form-group">
              <label>Department</label>
              <input type="text" [(ngModel)]="department" name="department" placeholder="e.g. Computer Science" required>
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label>Year</label>
                <input type="number" [(ngModel)]="year" name="year" min="1" max="4" placeholder="1-4" required (keypress)="allowOnlyIntegers($event)">
              </div>
              <div class="form-group half">
                <label>CGPA</label>
                <input type="number" [(ngModel)]="cgpa" name="cgpa" min="0" max="10" step="0.01" placeholder="0-10" required (keypress)="allowOnlyNumbers($event)">
              </div>
            </div>
          </ng-container>

          <!-- Company Fields -->
          <ng-container *ngIf="role === 'company'">
            <div class="form-group">
              <label>Company Name</label>
              <input type="text" [(ngModel)]="name" name="name" placeholder="Enter company name" required>
            </div>
            <div class="form-group">
              <label>HR Name</label>
              <input type="text" [(ngModel)]="hrName" name="hrName" placeholder="Enter HR name" required>
            </div>
            <div class="form-group">
              <label>Location</label>
              <input type="text" [(ngModel)]="location" name="location" placeholder="Enter location" required>
            </div>
          </ng-container>

          <button type="submit" class="btn btn-primary" [disabled]="loading">
            {{ loading ? 'Registering...' : 'Register' }}
          </button>
        </form>

        <p class="auth-link">Already have an account? <a routerLink="/login">Login here</a></p>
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
      padding: 20px;
    }
    .auth-card {
      background: #fff;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      width: 100%;
      max-width: 480px;
    }
    h2 { text-align: center; color: #2c3e50; margin: 0 0 5px; font-size: 28px; }
    .subtitle { text-align: center; color: #7f8c8d; margin: 0 0 25px; font-size: 14px; }
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 15px; }
    .error { background: #f8d7da; color: #721c24; }
    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; font-weight: 600; margin-bottom: 6px; color: #555; }
    .form-group input, .form-group select {
      width: 100%; padding: 10px 14px; border: 1px solid #ddd;
      border-radius: 6px; font-size: 14px; box-sizing: border-box;
    }
    .form-group input:focus, .form-group select:focus {
      outline: none; border-color: #3498db;
      box-shadow: 0 0 0 3px rgba(52,152,219,0.1);
    }
    .form-row { display: flex; gap: 15px; }
    .form-group.half { flex: 1; }
    .btn {
      width: 100%; padding: 12px; border: none; border-radius: 6px;
      font-size: 16px; cursor: pointer; font-weight: 600; margin-top: 5px;
    }
    .btn-primary { background: #3498db; color: #fff; }
    .btn-primary:hover { background: #2980b9; }
    .btn-primary:disabled { background: #95a5a6; cursor: not-allowed; }
    .auth-link { text-align: center; margin-top: 20px; color: #7f8c8d; }
    .auth-link a { color: #3498db; text-decoration: none; font-weight: 600; }
    .auth-link a:hover { text-decoration: underline; }
  `]
})
export class RegisterComponent {
  role = '';
  email = '';
  password = '';
  name = '';
  department = '';
  year: number | null = null;
  cgpa: number | null = null;
  hrName = '';
  location = '';
  errorMsg = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/']);
    }
  }

  onRoleChange(): void {
    this.name = '';
    this.department = '';
    this.year = null;
    this.cgpa = null;
    this.hrName = '';
    this.location = '';
  }

  onRegister(): void {
    if (!this.role || !this.email?.trim() || !this.password) {
      this.errorMsg = 'Please fill all required fields';
      return;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(this.email)) {
      this.errorMsg = 'Please enter a valid email address';
      return;
    }
    if (this.password.length < 6) {
      this.errorMsg = 'Password must be at least 6 characters';
      return;
    }
    if (this.role === 'student') {
      if (!this.name?.trim() || !this.department?.trim()) {
        this.errorMsg = 'Please fill all student details';
        return;
      }
      if (!this.year || this.year < 1 || this.year > 4) {
        this.errorMsg = 'Year must be between 1 and 4';
        return;
      }
      if (this.cgpa === null || this.cgpa < 0 || this.cgpa > 10) {
        this.errorMsg = 'CGPA must be between 0 and 10';
        return;
      }
    }
    if (this.role === 'company') {
      if (!this.name?.trim() || !this.hrName?.trim() || !this.location?.trim()) {
        this.errorMsg = 'Please fill all company details';
        return;
      }
    }

    this.loading = true;
    this.errorMsg = '';

    const data: any = {
      email: this.email,
      password: this.password,
      role: this.role,
      name: this.name,
    };

    if (this.role === 'student') {
      data.department = this.department;
      data.year = this.year;
      data.cgpa = this.cgpa;
    } else if (this.role === 'company') {
      data.hrName = this.hrName;
      data.location = this.location;
    }

    this.authService.register(data).subscribe({
      next: () => {
        this.loading = false;
        const role = this.authService.getRole();
        if (role === 'student') this.router.navigate(['/student']);
        else if (role === 'company') this.router.navigate(['/company']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Registration failed';
      }
    });
  }

  allowOnlyIntegers(event: KeyboardEvent): void {
    if (!/[0-9]/.test(event.key)) {
      event.preventDefault();
    }
  }

  allowOnlyNumbers(event: KeyboardEvent): void {
    if (!/[0-9.]/.test(event.key)) {
      event.preventDefault();
    }
  }
}
