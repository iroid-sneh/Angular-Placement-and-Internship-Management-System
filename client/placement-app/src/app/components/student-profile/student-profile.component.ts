import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Student</div>
        <div class="nav-links">
          <a routerLink="/student/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/student/jobs" class="nav-link">Jobs</a>
          <a routerLink="/student/applications" class="nav-link">Applications</a>
          <a routerLink="/student/profile" class="nav-link active">Profile</a>
          <a routerLink="/student/resume" class="nav-link">Resume</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">My Profile</h1>
      </div>

      <div class="glass-panel section-card profile-card">
        <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
        <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

        <form (ngSubmit)="onSave()" class="profile-form">
          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input type="text" class="form-control" [(ngModel)]="profile.name" name="name" required>
          </div>

          <div class="form-group">
            <label class="form-label">Department</label>
            <input type="text" class="form-control" [(ngModel)]="profile.department" name="department" required>
          </div>

          <div class="form-row">
            <div class="form-group half">
              <label class="form-label">Year of Study</label>
              <input type="number" class="form-control" [(ngModel)]="profile.year" name="year" min="1" max="4" required>
            </div>
            
            <div class="form-group half">
              <label class="form-label">CGPA</label>
              <input type="number" class="form-control" [(ngModel)]="profile.cgpa" name="cgpa" min="0" max="10" step="0.01" required>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Skills (comma separated)</label>
            <input type="text" class="form-control" [ngModel]="getSkillsString()" (ngModelChange)="setSkillsString($event)" name="skills" placeholder="e.g. React, Node.js, Angular">
          </div>

          <div class="form-actions mt-4">
            <button type="submit" class="btn-primary w-full" [disabled]="saving">
              {{ saving ? 'Saving Changes...' : 'Save Profile' }}
            </button>
          </div>
        </form>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Profile...</p>
    </div>
  `,
  styles: [`
    .nav-header { padding: 1rem 0; margin-bottom: 2rem; position: sticky; top: 0; z-index: 50; }
    .nav-content { display: flex; justify-content: space-between; align-items: center; }
    .logo { font-size: 1.5rem; font-weight: 700; color: var(--accent-primary); letter-spacing: -0.5px; }
    .nav-links { display: flex; gap: 1.5rem; align-items: center; }
    .nav-link { font-weight: 500; color: var(--text-secondary); }
    .nav-link:hover, .nav-link.active { color: var(--text-primary); }
    .btn-sm { padding: 0.4rem 1rem; font-size: 0.875rem; border-radius: var(--radius-sm); border: none; font-weight: 600; cursor: pointer; transition: var(--transition); }

    .main-content { padding-bottom: 5rem; }
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-4 { margin-top: 1.5rem; }
    
    .section-card { padding: 2rem; margin-bottom: 2rem; max-width: 600px; margin: 0 auto; }
    
    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    .form-row { display: flex; gap: 1rem; }
    .half { flex: 1; }
    .w-full { width: 100%; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class StudentProfileComponent implements OnInit {
  profile: any = {};
  loading = true;
  saving = false;
  successMsg = '';
  errorMsg = '';

  constructor(
    private studentService: StudentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.studentService.getProfile().subscribe({
      next: (res) => {
        this.profile = { ...res };
        if (!this.profile.skills) this.profile.skills = [];
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = 'Failed to load profile';
        this.loading = false;
      }
    });
  }

  getSkillsString(): string {
    return this.profile.skills ? this.profile.skills.join(', ') : '';
  }

  setSkillsString(value: string): void {
    if (!value) {
      this.profile.skills = [];
      return;
    }
    this.profile.skills = value.split(',').map(s => s.trim()).filter(s => s.length > 0);
  }

  onSave(): void {
    this.saving = true;
    this.studentService.updateProfile(this.profile).subscribe({
      next: (res) => {
        this.saving = false;
        this.successMsg = 'Profile updated successfully!';
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err.error?.message || 'Failed to update profile';
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
