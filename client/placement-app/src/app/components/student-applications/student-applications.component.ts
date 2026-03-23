import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-applications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Student</div>
        <div class="nav-links">
          <a routerLink="/student/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/student/jobs" class="nav-link">Jobs</a>
          <a routerLink="/student/applications" class="nav-link active">Applications</a>
          <a routerLink="/student/profile" class="nav-link">Profile</a>
          <a routerLink="/student/resume" class="nav-link">Resume</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">My Applications</h1>
      </div>

      <div class="glass-panel section-card">
        <div class="table-container" *ngIf="applications.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Job Role</th>
                <th>Company</th>
                <th>Type</th>
                <th>Applied On</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let app of applications">
                <td class="font-semibold">{{ app.jobId?.title || 'Unknown' }}</td>
                <td>{{ app.jobId?.companyId?.name || '-' }}</td>
                <td>
                  <span class="badge" [ngClass]="app.jobId?.type === 'Job' ? 'badge-teal' : 'badge-purple'">
                    {{ app.jobId?.type || '-' }}
                  </span>
                </td>
                <td class="text-muted">{{ (app.appliedAt || app.createdAt) | date:'mediumDate' }}</td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-teal': app.status === 'Selected',
                    'badge-orange': app.status === 'pending' || app.status === 'Applied',
                    'badge-blue': app.status === 'Interview Scheduled',
                    'badge-danger': app.status === 'Rejected'
                  }">{{ app.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="applications.length === 0" class="empty-state text-muted text-center py-5">
          You haven't applied to any jobs yet. <a routerLink="/student/jobs" class="link-primary">Browse Jobs</a>
        </div>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Applications...</p>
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
    .text-muted { color: var(--text-muted); }
    .link-primary { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
    .link-primary:hover { text-decoration: underline; }

    .section-card { padding: 1.5rem; margin-bottom: 2rem; }

    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-secondary); font-weight: 500; font-size: 0.875rem; }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid rgba(255,255,255,0.05); color: var(--text-primary); font-size: 0.9rem; }
    .table tbody tr:hover td { background: rgba(255,255,255,0.02); }
    
    .font-semibold { font-weight: 600; }
    
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: capitalize; }
    .badge-teal { background: rgba(16, 185, 129, 0.2); color: var(--success); }
    .badge-danger { background: rgba(239, 68, 68, 0.2); color: var(--danger); }
    .badge-orange { background: rgba(245, 158, 11, 0.2); color: var(--warning); }
    .badge-purple { background: rgba(168, 85, 247, 0.2); color: #a855f7; }
    .badge-blue { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class StudentApplicationsComponent implements OnInit {
  applications: any[] = [];
  loading = true;

  constructor(
    private studentService: StudentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.studentService.getMyApplications().subscribe({
      next: (res) => {
        this.applications = res || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
