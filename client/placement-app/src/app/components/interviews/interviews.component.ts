import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { AdminNavbarComponent } from '../shared/admin-navbar.component';

@Component({
  selector: 'app-interviews',
  standalone: true,
  imports: [CommonModule, AdminNavbarComponent],
  template: `
    <app-admin-navbar></app-admin-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">Scheduled Interviews</h1>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <!-- Interviews List -->
      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">Upcoming Interview Pipeline</h2>
          <p class="text-sm text-muted">Applications spanning across the platform with interviews scheduled.</p>
        </div>
        
        <div class="table-container" *ngIf="interviews.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Company</th>
                <th>Job Title</th>
                <th>Resume</th>
                <th>Interview Date</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let app of interviews">
                <td>
                  <div class="font-semibold">{{ app.student?.name || 'Unknown' }}</div>
                  <div class="text-xs text-muted">{{ app.student?.email || 'N/A' }}</div>
                </td>
                <td class="font-semibold">{{ app.company?.name || 'Unknown' }}</td>
                <td>{{ app.job?.title || 'Unknown' }}</td>
                <td>
                  <a *ngIf="getResumeUrl(app)" [href]="getResumeUrl(app)" target="_blank" rel="noopener" class="link-primary text-sm font-semibold">View PDF</a>
                  <span *ngIf="!getResumeUrl(app)" class="text-muted text-sm">Not provided</span>
                </td>
                <td class="text-muted">{{ app.interviewDate | date:'medium' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div *ngIf="interviews.length === 0" class="empty-state text-muted text-center py-5">
          <p>No interviews are currently scheduled on the platform.</p>
        </div>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Interviews...</p>
    </div>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .link-primary { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
    .link-primary:hover { text-decoration: underline; }

    .section-card { padding: 1.5rem; margin-bottom: 2rem; }
    .section-header { margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); margin-bottom: 0.25rem; }

    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-secondary); font-weight: 500; font-size: 0.875rem; }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid rgba(255,255,255,0.05); color: var(--text-primary); font-size: 0.9rem; }
    .table tbody tr:hover td { background: rgba(255,255,255,0.02); }
    
    .font-semibold { font-weight: 600; }
    
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class InterviewsComponent implements OnInit {
  interviews: any[] = [];
  loading = true;
  successMsg = '';
  errorMsg = '';

  constructor(
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    this.loadInterviews();
  }

  loadInterviews(): void {
    this.adminService.getApplications().subscribe({
      next: (res: any) => {
        const apps = Array.isArray(res) ? res : res.applications || [];
        this.interviews = apps.filter((a: any) => a.status === 'Interview Scheduled');
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load interviews';
        this.loading = false;
      }
    });
  }
  getResumeUrl(app: any): string {
    const resumeUrl = app.student?.resumeUrl;
    return resumeUrl ? `http://localhost:5000${resumeUrl}` : '';
  }
}
