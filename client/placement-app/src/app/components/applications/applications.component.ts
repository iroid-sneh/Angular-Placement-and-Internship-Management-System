import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { AdminNavbarComponent } from '../shared/admin-navbar.component';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [CommonModule, AdminNavbarComponent],
  template: `
    <app-admin-navbar></app-admin-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="hero-card glass-panel">
        <div>
          <h1 class="page-title">Platform Applications</h1>
          <p class="page-subtitle">Track every submitted application with linked student, job, company, and resume details.</p>
        </div>
        <div class="hero-stat">
          <span>Total Applications</span>
          <strong>{{ applications.length }}</strong>
        </div>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">All Student Applications</h2>
        </div>

        <div class="table-container" *ngIf="applications.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Company</th>
                <th>Job Title</th>
                <th>Resume</th>
                <th>Applied On</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let app of applications">
                <td>
                  <div class="font-semibold">{{ app.student?.name || 'Unknown' }}</div>
                  <div class="text-xs text-muted">{{ app.student?.email || 'N/A' }}</div>
                </td>
                <td class="font-semibold">{{ app.company?.name || 'Unknown' }}</td>
                <td>{{ app.job?.title || 'Unknown' }}</td>
                <td>
                  <div class="resume-actions" *ngIf="getResumeUrl(app); else missingResume">
                    <a [href]="getResumeUrl(app)" target="_blank" rel="noopener" class="btn-resume btn-view">
                      <span>👁️</span> View
                    </a>
                    <a [href]="getResumeUrl(app)" download="applicant-resume.pdf" class="btn-resume btn-download">
                      <span>💾</span> Download
                    </a>
                  </div>
                  <ng-template #missingResume>
                    <span class="text-muted text-sm italic">Not provided</span>
                  </ng-template>
                </td>
                <td class="text-muted">{{ app.createdAt | date:'mediumDate' }}</td>
                <td>
                  <span class="badge" [ngClass]="getStatusClass(app.status)">{{ getStatusLabel(app.status) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="applications.length === 0" class="empty-state text-muted text-center py-5">
          <p>No applications have been made on the platform yet.</p>
        </div>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Applications...</p>
    </div>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .hero-card { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 2rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .hero-stat { min-width: 180px; padding: 1rem 1.2rem; border-radius: 16px; border: 1px solid var(--border-color); background: var(--bg-tertiary); text-align: right; }
    .hero-stat span { display: block; font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; }
    .hero-stat strong { font-size: 2rem; color: var(--text-primary); }
    .page-subtitle { margin: 0; color: var(--text-muted); }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .italic { font-style: italic; }
    .section-card { padding: 1.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
    .section-header { margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 700; color: var(--text-primary); }
    .message { padding: 0.85rem 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.95rem; }
    .success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 2px solid var(--border-color); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; background: var(--bg-tertiary); }
    .table td { padding: 1.1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-size: 0.9rem; vertical-align: middle; }
    .table tbody tr:hover td { background: var(--bg-primary); }
    .font-semibold { font-weight: 600; }
    
    .resume-actions { display: flex; gap: 0.65rem; }
    .btn-resume {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 0.45rem 0.9rem; border-radius: 10px;
      font-size: 0.8rem; font-weight: 600; text-decoration: none;
      transition: all 0.2s ease; cursor: pointer;
      border: 1px solid var(--border-color);
    }
    .btn-view { background: #f8fafc; color: #475569; }
    .btn-view:hover { background: #f1f5f9; border-color: var(--accent-primary); color: var(--accent-primary); transform: translateY(-1px); }
    .btn-download { background: #f0fdf4; color: #166534; border-color: #bbf7d0; }
    .btn-download:hover { background: #dcfce7; border-color: #10b981; transform: translateY(-1px); }

    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: capitalize; }
    .badge-teal { background: #ecfdf5; color: #059669; border: 1px solid #10b98140; }
    .badge-danger { background: #fef2f2; color: #dc2626; border: 1px solid #ef444440; }
    .badge-orange { background: #fffbeb; color: #d97706; border: 1px solid #f59e0b40; }
    .badge-purple { background: #eef2ff; color: #4f46e5; border: 1px solid #6366f140; }
    .badge-blue { background: #eff6ff; color: #2563eb; border: 1px solid #3b82f640; }
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ApplicationsComponent implements OnInit {
  applications: any[] = [];
  loading = true;
  successMsg = '';
  errorMsg = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.adminService.getApplications().subscribe({
      next: (res: any) => {
        this.applications = Array.isArray(res) ? res : res.applications || [];
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load applications';
        this.loading = false;
      }
    });
  }

  getResumeUrl(app: any): string {
    const resumeUrl = app.student?.resumeUrl;
    return resumeUrl ? `http://localhost:5000${resumeUrl}` : '';
  }

  getStatusLabel(status: string): string {
    return status === 'Selected' ? 'Accepted' : status;
  }

  getStatusClass(status: string): string {
    if (status === 'Accepted' || status === 'Selected') return 'badge-teal';
    if (status === 'Rejected') return 'badge-danger';
    if (status === 'Interview Scheduled') return 'badge-blue';
    if (status === 'Shortlisted') return 'badge-purple';
    if (status === 'Pending') return 'badge-orange';
    return 'badge-orange';
  }
}
