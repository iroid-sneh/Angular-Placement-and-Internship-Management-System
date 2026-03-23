import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService, AuthUser } from '../../services/auth.service';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'app-company-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Company</div>
        <div class="nav-links">
          <a routerLink="/company/dashboard" class="nav-link active">Dashboard</a>
          <a routerLink="/company/company-jobs" class="nav-link">Jobs</a>
          <a routerLink="/company/applicants" class="nav-link">Applicants</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <!-- Welcome Section -->
      <div class="welcome-section glass-panel">
        <div>
          <h1 class="page-title">{{ user?.name || 'Company' }} Dashboard</h1>
          <p class="text-muted">Manage your job postings and applicants efficiently.</p>
        </div>
        <div class="action-buttons">
          <button class="btn-primary" routerLink="/company/company-jobs">Post a New Job</button>
        </div>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <!-- Stats Row -->
      <div class="stats-grid">
        <div class="stat-card glass-panel border-purple">
          <div class="stat-title">Posted Jobs</div>
          <div class="stat-value text-purple">{{ jobs.length }}</div>
        </div>
        <div class="stat-card glass-panel border-teal">
          <div class="stat-title">Total Applicants</div>
          <div class="stat-value text-teal">{{ applicants.length }}</div>
        </div>
      </div>

      <div class="content-grid">
        <div class="main-column" style="grid-column: 1 / -1;">
          <!-- Recent Applications -->
          <div class="glass-panel section-card">
            <div class="section-header">
              <h2 class="section-title">Recent Applications</h2>
              <a routerLink="/company/applicants" class="link-primary text-sm">View All Applicants</a>
            </div>
            
            <div class="table-container" *ngIf="applicants.length > 0">
              <table class="table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Job Title</th>
                    <th>Applied On</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let app of applicants.slice(0, 5)">
                    <td class="font-semibold">{{ app.student?.name || 'Unknown' }}</td>
                    <td>{{ app.job?.title || 'Unknown' }}</td>
                    <td class="text-muted">{{ app.createdAt | date:'mediumDate' }}</td>
                    <td>
                      <span class="badge" [ngClass]="{
                        'badge-teal': app.status === 'Selected' || app.status === 'approved',
                        'badge-orange': app.status === 'pending' || app.status === 'Applied',
                        'badge-purple': app.status === 'Interview Scheduled',
                        'badge-danger': app.status === 'Rejected'
                      }">{{ app.status }}</span>
                    </td>
                    <td>
                      <div class="action-btns">
                        <button class="btn-sm btn-approve" *ngIf="app.status !== 'Selected'" (click)="updateStatus(app._id, 'Selected')">Accept</button>
                        <button class="btn-sm btn-reject" *ngIf="app.status !== 'Rejected'" (click)="updateStatus(app._id, 'Rejected')">Reject</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div *ngIf="applicants.length === 0" class="empty-state text-muted text-center py-4">
              No applications received yet.
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Dashboard...</p>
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
    .welcome-section { display: flex; justify-content: space-between; align-items: center; padding: 2rem; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
    .text-muted { color: var(--text-muted); }
    .action-buttons { display: flex; gap: 1rem; }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .stat-card { padding: 1.5rem; border-top: 4px solid transparent; }
    .stat-card.border-teal { border-top-color: var(--success); }
    .stat-card.border-purple { border-top-color: var(--accent-primary); }
    .stat-title { font-size: 0.9rem; font-weight: 500; color: var(--text-secondary); margin-bottom: 0.5rem; }
    .stat-value { font-size: 2.5rem; font-weight: 700; }
    .text-teal { color: var(--success); }
    .text-purple { color: var(--accent-primary); }

    .section-card { padding: 1.5rem; margin-bottom: 2rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }
    .link-primary { color: var(--accent-primary); text-decoration: none; transition: var(--transition); }
    .link-primary:hover { color: var(--accent-hover); text-decoration: underline; }
    .text-sm { font-size: 0.875rem; }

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
    .badge-purple { background: rgba(99, 102, 241, 0.2); color: var(--accent-primary); }
    
    .action-btns { display: flex; gap: 0.5rem; }
    .btn-approve { background: rgba(16, 185, 129, 0.1); color: var(--success); }
    .btn-approve:hover { background: var(--success); color: white; }
    .btn-reject { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
    .btn-reject:hover { background: var(--danger); color: white; }

    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 15px; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class CompanyDashboardComponent implements OnInit {
  user: AuthUser | null = null;
  jobs: any[] = [];
  applicants: any[] = [];
  loading = true;
  successMsg = '';
  errorMsg = '';

  constructor(
    private authService: AuthService,
    private companyService: CompanyService
  ) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    forkJoin({
      jobs: this.companyService.getJobs(),
      applicants: this.companyService.getApplicants()
    }).subscribe({
      next: (res) => {
        this.jobs = res.jobs || [];
        this.applicants = res.applicants || [];
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Failed to load dashboard data';
        this.loading = false;
      }
    });
  }

  updateStatus(appId: string, status: string): void {
    this.companyService.updateApplicantStatus(appId, { status }).subscribe({
      next: () => {
        this.successMsg = `Application marked as ${status}`;
        setTimeout(() => this.successMsg = '', 3000);
        this.loadDashboard();
      },
      error: (err) => {
        this.errorMsg = err.error?.message || `Failed to update application`;
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
