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
    <div class="auth-wrapper">
      <div class="glass-panel auth-card">
        <h2 class="page-title text-center">Register</h2>
        <p class="page-subtitle text-center">Create your account</p>

        <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

        <form (ngSubmit)="onRegister()">
          
          <div class="form-group text-center mb-4">
            <div class="role-toggle">
              <button type="button" class="btn-role" [class.active]="role === 'student'" (click)="setRole('student')">Student</button>
              <button type="button" class="btn-role" [class.active]="role === 'company'" (click)="setRole('company')">Company</button>
            </div>
          </div>

          <!-- Student Fields -->
          <ng-container *ngIf="role === 'student'">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input type="text" class="form-control" [(ngModel)]="fullName" name="fullName" placeholder="Enter full name" required>
            </div>
            <div class="form-group">
              <label class="form-label">Enrollment Number</label>
              <input type="text" class="form-control" [(ngModel)]="enrollmentNumber" name="enrollmentNumber" placeholder="e.g. ENR-12345" required>
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input type="email" class="form-control" [(ngModel)]="email" name="email" placeholder="Enter email address" required pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}">
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">Phone Number</label>
                <input type="text" class="form-control" [(ngModel)]="phone" name="phone" placeholder="10-digit number" required>
              </div>
              <div class="form-group half">
                <label class="form-label">Department</label>
                <input type="text" class="form-control" [(ngModel)]="department" name="department" placeholder="e.g. Computer Science" required>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">Year / Semester</label>
                <input type="text" class="form-control" [(ngModel)]="yearOrSemester" name="yearOrSemester" placeholder="e.g. Semester 6 or 3rd Year" required>
              </div>
              <div class="form-group half">
                <label class="form-label">CGPA</label>
                <input type="number" class="form-control" [(ngModel)]="cgpa" name="cgpa" min="0" max="10" step="0.5" placeholder="0-10" required (keypress)="allowOnlyNumbers($event)">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Backlogs</label>
              <input type="number" class="form-control" [(ngModel)]="backlogs" name="backlogs" min="0" placeholder="Number of backlogs" required (keypress)="allowOnlyIntegers($event)">
            </div>
            <div class="form-group">
              <label class="form-label">Skills</label>
              <input type="text" class="form-control" [(ngModel)]="skills" name="skills" placeholder="e.g. HTML, CSS, JavaScript (comma separated)" required>
            </div>
          </ng-container>

          <!-- Company Fields -->
          <ng-container *ngIf="role === 'company'">
            <div class="form-group">
              <label class="form-label">Company Name</label>
              <input type="text" class="form-control" [(ngModel)]="companyName" name="companyName" placeholder="Enter company name" required>
            </div>
            <div class="form-group">
              <label class="form-label">HR Name</label>
              <input type="text" class="form-control" [(ngModel)]="hrName" name="hrName" placeholder="Enter HR full name" required>
            </div>
            <div class="form-group">
              <label class="form-label">Email ID</label>
              <input type="email" class="form-control" [(ngModel)]="email" name="email" placeholder="Enter company email" required pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}">
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label class="form-label">Phone Number</label>
                <input type="text" class="form-control" [(ngModel)]="phone" name="phone" placeholder="10-digit number" required>
              </div>
              <div class="form-group half">
                <label class="form-label">Location</label>
                <input type="text" class="form-control" [(ngModel)]="location" name="location" placeholder="Enter location" required>
              </div>
            </div>
          </ng-container>

          <div class="form-row">
            <div class="form-group half">
              <label class="form-label">Password</label>
              <input type="password" class="form-control" [(ngModel)]="password" name="password" placeholder="Create a password" required>
            </div>
            <div class="form-group half">
              <label class="form-label">Confirm Password</label>
              <input type="password" class="form-control" [(ngModel)]="confirmPassword" name="confirmPassword" placeholder="Confirm your password" required>
            </div>
          </div>

          <button type="submit" class="btn-primary w-full mt-4" [disabled]="loading">
            {{ loading ? 'Registering...' : 'Create Account' }}
          </button>
        </form>

        <div class="auth-footer text-center mt-4">
          <p>Already have an account? <a routerLink="/login" class="link-primary">Login here</a></p>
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
      max-width: 550px;
      padding: 2.5rem;
    }
    .text-center { text-align: center; }
    .w-full { width: 100%; }
    .mt-4 { margin-top: 1.5rem; }
    .mb-4 { margin-bottom: 1.5rem; }
    .form-row { display: flex; gap: 1rem; }
    .half { flex: 1; }
    
    .role-toggle {
      display: inline-flex;
      background: rgba(255, 255, 255, 0.05);
      padding: 5px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .btn-role {
      padding: 8px 30px;
      border: none;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      border-radius: 6px;
      font-weight: 500;
      transition: all 0.3s ease;
      font-size: 0.95rem;
    }
    .btn-role.active {
      background: var(--accent-primary);
      color: white;
      box-shadow: 0 2px 10px rgba(99, 102, 241, 0.3);
    }
    
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 20px; font-size: 0.9rem; }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }
    
    .auth-footer { color: var(--text-muted); font-size: 0.9rem; }
    .link-primary { color: var(--accent-primary); font-weight: 500; }
    .link-primary:hover { color: var(--accent-hover); text-decoration: underline; }
  `]
})
export class RegisterComponent {
  role = 'student';
  email = '';
  password = '';
  confirmPassword = '';
  phone = '';
  
  // Student
  fullName = '';
  enrollmentNumber = '';
  department = '';
  yearOrSemester = '';
  cgpa: number | null = null;
  backlogs: number | null = null;
  skills = '';

  // Company
  companyName = '';
  hrName = '';
  location = '';

  errorMsg = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {
    if (this.authService.isLoggedIn()) {
      this.redirectToDashboard();
    }
  }

  setRole(selectedRole: string): void {
    if (this.role !== selectedRole) {
      this.role = selectedRole;
      this.errorMsg = '';
      
      // Clear Student fields
      this.fullName = '';
      this.enrollmentNumber = '';
      this.department = '';
      this.yearOrSemester = '';
      this.cgpa = null;
      this.backlogs = null;
      this.skills = '';
      
      // Clear Company fields
      this.companyName = '';
      this.hrName = '';
      this.location = '';
    }
  }

  onRegister(): void {
    this.errorMsg = '';
    const nameToVerify = this.role === 'company' ? this.companyName : this.fullName;
    if (!this.email?.trim() || !this.password || !nameToVerify?.trim()) {
      this.errorMsg = 'Name, Email and Password are required';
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
    if (this.password !== this.confirmPassword) {
      this.errorMsg = 'Passwords do not match';
      return;
    }

    // Phone validation
    const rawPhone = this.phone || '';
    const cleanPhone = rawPhone.replace(/\D/g, ''); // Strip non-digits
    
    if (cleanPhone.length !== 10) {
      this.errorMsg = 'Provide a valid 10-digit phone number (digits only)';
      return;
    }
    if (/^(\d)\1{9}$/.test(cleanPhone)) {
      this.errorMsg = 'Provide a logical 10-digit phone number, not all same digits';
      return;
    }

    const data: any = {
      email: this.email,
      password: this.password,
      role: this.role,
      phone: cleanPhone
    };

    if (this.role === 'student') {
      if (!this.fullName?.trim() || !this.department?.trim() || !this.enrollmentNumber?.trim() || !this.yearOrSemester?.trim() || !this.skills?.trim()) {
        this.errorMsg = 'Please fill all student details';
        return;
      }
      if (this.cgpa === null || this.backlogs === null) {
        this.errorMsg = 'CGPA and Backlogs are required';
        return;
      }
      if (!/^ENR-/.test(this.enrollmentNumber.trim())) {
        this.errorMsg = 'Enrollment Number must start with ENR-';
        return;
      }
      if (this.cgpa === null || this.cgpa < 0 || this.cgpa > 10) {
        this.errorMsg = 'CGPA must be between 0 and 10';
        return;
      }
      if (this.backlogs === null || this.backlogs < 0) {
        this.errorMsg = 'Backlogs cannot be negative';
        return;
      }
      data.fullName = this.fullName;
      data.enrollmentNumber = this.enrollmentNumber;
      data.department = this.department;
      data.yearOrSemester = this.yearOrSemester;
      data.cgpa = this.cgpa;
      data.backlogs = this.backlogs;
      data.skills = this.skills;
    } else if (this.role === 'company') {
      if (!this.companyName?.trim() || !this.hrName?.trim() || !this.location?.trim()) {
        this.errorMsg = 'Please fill all company details';
        return;
      }
      data.companyName = this.companyName;
      data.hrName = this.hrName;
      data.location = this.location;
    }

    this.loading = true;

    this.authService.register(data).subscribe({
      next: () => {
        this.loading = false;
        // Proceed to Login page exactly as required
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Registration failed';
      }
    });
  }

  private redirectToDashboard(): void {
    const role = this.authService.getRole();
    if (role === 'admin') this.router.navigate(['/admin/dashboard']);
    else if (role === 'student') this.router.navigate(['/student/dashboard']);
    else if (role === 'company') this.router.navigate(['/company/dashboard']);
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
