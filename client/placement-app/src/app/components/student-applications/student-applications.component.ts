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
    <!-- Top Navigation Area -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="nav-left">
          <div class="logo">PIMS</div>
        </div>
        <div class="nav-center">
          <div class="nav-links">
            <a routerLink="/student/dashboard" class="nav-link">Dashboard</a>
            <a routerLink="/student/jobs" class="nav-link">Jobs</a>
            <a routerLink="/student/applications" class="nav-link active">Applications</a>
            <a routerLink="/student/profile" class="nav-link">Profile</a>
            <a routerLink="/student/resume" class="nav-link">Resume</a>
          </div>
        </div>
        <div class="nav-right">
          <button (click)="logout()" class="btn-logout">Logout</button>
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
                <th>Interview Date</th>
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
                <td class="text-muted">
                  <span *ngIf="app.interviewDate && app.status !== 'Pending'">{{ app.interviewDate | date:'medium' }}</span>
                  <span *ngIf="!app.interviewDate || app.status === 'Pending'">-</span>
                </td>
                <td>
                  <span class="badge" [ngClass]="{
                    'badge-teal': app.status === 'Accepted' || app.status === 'Selected',
                    'badge-orange': app.status === 'pending' || app.status === 'Applied' || app.status === 'Pending',
                    'badge-purple': app.status === 'Shortlisted',
                    'badge-blue': app.status === 'Interview Scheduled',
                    'badge-danger': app.status === 'Rejected'
                  }">{{ getStatusLabel(app.status) }}</span>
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
    .nav-header { padding: 0.75rem 0; margin-bottom: 2rem; position: sticky; top: 0; z-index: 50; background: var(--bg-secondary) !important; border-bottom: 1px solid var(--border-color); box-shadow: var(--shadow-sm); }
    .nav-content { display: flex; justify-content: space-between; align-items: center; }
    .nav-left { flex: 0 0 150px; }
    .nav-center { flex: 1; display: flex; justify-content: center; }
    .nav-right { flex: 0 0 150px; display: flex; justify-content: flex-end; }
    
    .logo { font-size: 1.5rem; font-weight: 800; color: var(--accent-primary); letter-spacing: -1px; }
    .nav-links { display: flex; gap: 0.5rem; align-items: center; background: var(--bg-tertiary); padding: 0.4rem; border-radius: 12px; border: 1px solid var(--border-color); }
    .nav-link { font-weight: 500; color: var(--text-secondary); padding: 0.5rem 1rem; border-radius: 8px; transition: all 0.2s; font-size: 0.9rem; }
    .nav-link:hover { color: var(--accent-primary); background: rgba(37, 99, 235, 0.05); }
    .nav-link.active { color: white !important; background: var(--accent-primary); box-shadow: 0 4px 12px -2px rgba(37, 99, 235, 0.3); }
    
    .btn-logout { background: #e74c3c; color: white; border: none; padding: 0.5rem 1.25rem; border-radius: 8px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px -2px rgba(231, 76, 60, 0.3); }
    .btn-logout:hover { background: #c0392b; transform: translateY(-1px); box-shadow: 0 6px 15px -2px rgba(231, 76, 60, 0.4); }

    .main-content { padding-bottom: 5rem; }
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .text-muted { color: var(--text-muted); }
    .link-primary { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
    .link-primary:hover { text-decoration: underline; }

    .section-card { padding: 1.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }

    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 2px solid var(--border-color); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; background: var(--bg-tertiary); }
    .table td { padding: 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-size: 0.9rem; }
    .table tbody tr:hover td { background: var(--bg-primary); }
    
    .font-semibold { font-weight: 600; }
    
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: capitalize; }
    .badge-teal { background: #ecfdf5; color: #059669; border: 1px solid #10b98140; }
    .badge-danger { background: #fef2f2; color: #dc2626; border: 1px solid #ef444440; }
    .badge-orange { background: #fffbeb; color: #d97706; border: 1px solid #f59e0b40; }
    .badge-purple { background: #f5f3ff; color: #7c3aed; border: 1px solid #a78bfa40; }
    .badge-blue { background: #eff6ff; color: #2563eb; border: 1px solid #3b82f640; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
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

  getStatusLabel(status: string): string {
    return status === 'Selected' ? 'Accepted' : status;
  }
}
