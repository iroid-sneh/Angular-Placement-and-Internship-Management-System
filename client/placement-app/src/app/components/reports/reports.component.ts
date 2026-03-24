import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { AdminNavbarComponent } from '../shared/admin-navbar.component';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, AdminNavbarComponent],
  template: `
    <app-admin-navbar></app-admin-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">System Activity Reports</h1>
      </div>

      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <!-- Reports Section -->
      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">Current Platform Metrics</h2>
          <p class="text-sm text-muted">A detailed overview of records stored in the database.</p>
        </div>
        
        <div class="stats-grid mt-4">
            <div class="stat-card">
              <div class="stat-icon bg-blue">👤</div>
              <div class="stat-info">
                <span class="stat-value">{{ summary.students }}</span>
                <span class="stat-label">Total Student Profiles</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-purple">🏢</div>
              <div class="stat-info">
                <span class="stat-value">{{ summary.companies }}</span>
                <span class="stat-label">Registered Companies</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-orange">💼</div>
              <div class="stat-info">
                <span class="stat-value">{{ summary.jobs }}</span>
                <span class="stat-label">Active Job Postings</span>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-teal">📄</div>
              <div class="stat-info">
                <span class="stat-value">{{ summary.applications }}</span>
                <span class="stat-label">Applications Submitted</span>
              </div>
            </div>
        </div>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Reports Data...</p>
    </div>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-4 { margin-top: 1.5rem; }
    .text-sm { font-size: 0.875rem; }
    .text-muted { color: var(--text-muted); }

    .section-card { padding: 2rem; margin-bottom: 2rem; }
    .section-header { margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); margin-bottom: 0.25rem; }

    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem; }
    .stat-card { background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); padding: 1.5rem; border-radius: var(--radius-lg); display: flex; align-items: center; gap: 1rem; transition: transform 0.3s ease, border-color 0.3s ease; }
    .stat-card:hover { transform: translateY(-5px); border-color: rgba(255, 255, 255, 0.2); }
    .stat-icon { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
    .bg-blue { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
    .bg-purple { background: rgba(168, 85, 247, 0.2); color: #a855f7; }
    .bg-orange { background: rgba(249, 115, 22, 0.2); color: #f97316; }
    .bg-teal { background: rgba(20, 184, 166, 0.2); color: #14b8a6; }
    .stat-info { display: flex; flex-direction: column; }
    .stat-value { font-size: 1.75rem; font-weight: 700; color: var(--text-primary); line-height: 1; margin-bottom: 0.25rem; }
    .stat-label { font-size: 0.875rem; color: var(--text-secondary); font-weight: 500; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ReportsComponent implements OnInit {
  summary = { students: 0, companies: 0, jobs: 0, applications: 0 };
  loading = true;
  errorMsg = '';

  constructor(
    private adminService: AdminService
  ) {}

  ngOnInit(): void {
    this.adminService.getReportSummary().subscribe({
      next: (res: any) => {
        this.summary = res || { students: 0, companies: 0, jobs: 0, applications: 0 };
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load report metrics.';
        this.loading = false;
      }
    });
  }
}
