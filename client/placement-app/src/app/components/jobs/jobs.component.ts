import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { AdminNavbarComponent } from '../shared/admin-navbar.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [CommonModule, AdminNavbarComponent, ConfirmDialogComponent],
  template: `
    <app-admin-navbar></app-admin-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="hero-card glass-panel">
        <div>
          <h1 class="page-title">All Job Postings</h1>
          <p class="page-subtitle">Monitor every company posting with the same polished view used across the rest of the platform.</p>
        </div>
        <div class="hero-stat">
          <span>Active Records</span>
          <strong>{{ jobs.length }}</strong>
        </div>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">Platform Jobs Overview</h2>
        </div>

        <div class="table-container" *ngIf="jobs.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Company</th>
                <th>Type</th>
                <th>Package/Stipend</th>
                <th>Skills</th>
                <th>Posted On</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let j of jobs">
                <td class="font-semibold">{{ j.title }}</td>
                <td>{{ getCompanyName(j.companyId) }}</td>
                <td>
                  <span class="badge" [ngClass]="j.type === 'Job' ? 'badge-teal' : 'badge-purple'">{{ j.type }}</span>
                </td>
                <td>{{ j.packageOrStipend }}</td>
                <td>
                  <div class="skills-tags">
                    <span class="skill-tag" *ngFor="let s of j.skills">{{ s }}</span>
                    <span class="text-muted" *ngIf="!j.skills || j.skills.length === 0">N/A</span>
                  </div>
                </td>
                <td class="text-muted">{{ j.createdAt | date:'mediumDate' }}</td>
                <td>
                  <button class="btn-sm btn-delete" (click)="jobToDelete = j">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="jobs.length === 0" class="empty-state text-muted text-center py-5">
          <p>No jobs posted on the platform yet.</p>
        </div>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Jobs Data...</p>
    </div>

    <app-confirm-dialog
      [open]="!!jobToDelete"
      title="Delete Job Posting?"
      message="This removes the selected job and every application submitted for it."
      confirmLabel="Delete Job"
      [danger]="true"
      (confirm)="confirmDelete()"
      (cancel)="jobToDelete = null">
    </app-confirm-dialog>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .hero-card { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 2rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .hero-stat { min-width: 180px; padding: 1rem 1.2rem; border-radius: 16px; border: 1px solid var(--border-color); background: var(--bg-tertiary); text-align: right; }
    .hero-stat span { display: block; font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; }
    .hero-stat strong { font-size: 2rem; color: var(--text-primary); }
    .page-subtitle { margin: 0; color: var(--text-muted); }
    .text-muted { color: var(--text-muted); }
    .section-card { padding: 1.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
    .section-header { margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; }
    .section-title { font-size: 1.25rem; font-weight: 700; color: var(--text-primary); }
    .message { padding: 0.85rem 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.95rem; }
    .success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 2px solid var(--border-color); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; background: var(--bg-tertiary); }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-size: 0.9rem; }
    .table tbody tr:hover td { background: var(--bg-primary); }
    .font-semibold { font-weight: 600; }
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .badge-teal { background: #ecfdf5; color: #059669; border: 1px solid #10b98140; }
    .badge-purple { background: #f5f3ff; color: #7c3aed; border: 1px solid #a78bfa40; }
    .skills-tags { display: flex; flex-wrap: wrap; gap: 0.25rem; max-width: 180px; }
    .skill-tag { font-size: 0.7rem; background: var(--bg-tertiary); padding: 2px 6px; border-radius: 999px; border: 1px solid var(--border-color); }
    .btn-sm { padding: 0.45rem 0.85rem; font-size: 0.8rem; border-radius: 10px; font-weight: 600; }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class JobsComponent implements OnInit {
  jobs: any[] = [];
  loading = true;
  successMsg = '';
  errorMsg = '';
  jobToDelete: any = null;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadJobs();
  }

  getCompanyName(companyId: any): string {
    return typeof companyId === 'object' && companyId ? companyId.name : 'Unknown';
  }

  loadJobs(): void {
    this.adminService.getJobs().subscribe({
      next: (res: any) => {
        this.jobs = Array.isArray(res) ? res : res.jobs || [];
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load jobs';
        this.loading = false;
      }
    });
  }

  confirmDelete(): void {
    if (!this.jobToDelete?._id) {
      return;
    }

    this.adminService.deleteJob(this.jobToDelete._id).subscribe({
      next: () => {
        this.successMsg = 'Job deleted successfully.';
        this.jobToDelete = null;
        setTimeout(() => this.successMsg = '', 3000);
        this.loadJobs();
      },
      error: (err: any) => {
        this.errorMsg = err.error?.message || 'Failed to delete job.';
        this.jobToDelete = null;
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }
}
