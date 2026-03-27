import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService, AuthUser } from '../../services/auth.service';
import { CompanyApplicant, CompanyService } from '../../services/company.service';
import { CompanyNavbarComponent } from '../shared/company-navbar.component';

@Component({
  selector: 'app-company-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CompanyNavbarComponent],
  template: `
    <app-company-navbar></app-company-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="welcome-section glass-panel">
        <div>
          <h1 class="page-title">{{ user?.name || 'Company' }} Dashboard</h1>
          <p class="text-muted">Track job posts, review applicants, and move candidates through your hiring workflow.</p>
        </div>
        <div class="action-buttons">
          <button class="btn-secondary" routerLink="/company/profile">Edit Profile</button>
          <button class="btn-primary" routerLink="/company/company-jobs">Manage Jobs</button>
        </div>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="stats-grid">
        <div class="stat-card glass-panel border-purple">
          <div class="stat-title">Posted Jobs</div>
          <div class="stat-value text-purple">{{ jobs.length }}</div>
        </div>
        <div class="stat-card glass-panel border-teal">
          <div class="stat-title">Total Applicants</div>
          <div class="stat-value text-teal">{{ applicants.length }}</div>
        </div>
        <div class="stat-card glass-panel border-blue">
          <div class="stat-title">Interviews Scheduled</div>
          <div class="stat-value text-blue">{{ interviewCount }}</div>
        </div>
        <div class="stat-card glass-panel border-orange">
          <div class="stat-title">Offers Sent</div>
          <div class="stat-value text-orange">{{ acceptedCount }}</div>
        </div>
      </div>

      <div class="glass-panel section-card">
        <div class="section-header">
          <div>
            <h2 class="section-title">Recent Applications</h2>
            <p class="section-copy">Applicant data now comes with the linked student profile, so you can review details and resume without leaving the dashboard.</p>
          </div>
          <a routerLink="/company/applicants" class="link-primary text-sm">Open full applicants list</a>
        </div>

        <div class="table-container" *ngIf="applicants.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Job</th>
                <th>Resume</th>
                <th>Applied On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let app of applicants.slice(0, 5)">
                <td>
                  <div class="font-semibold">{{ app.student?.name || 'Unknown' }}</div>
                  <div class="meta-line">{{ app.student?.department || 'Department not added' }}</div>
                </td>
                <td>
                  <div class="font-semibold">{{ app.job?.title || 'Unknown' }}</div>
                  <div class="meta-line">{{ app.job?.type || 'Role' }}</div>
                </td>
                <td>
                  <a *ngIf="getResumeUrl(app)" [href]="getResumeUrl(app)" target="_blank" rel="noopener" class="link-primary text-sm">View Resume</a>
                  <span *ngIf="!getResumeUrl(app)" class="text-muted text-sm">Not provided</span>
                </td>
                <td class="text-muted">{{ app.createdAt | date:'mediumDate' }}</td>
                <td>
                  <span class="badge" [ngClass]="getStatusClass(app.status)">{{ getStatusLabel(app.status) }}</span>
                  <div class="meta-line" *ngIf="app.interviewDate">Interview: {{ app.interviewDate | date:'medium' }}</div>
                  <div class="interview-expired-notice" *ngIf="app.status === 'Pending'">
                    Interview date has passed. Please update candidate status.
                  </div>
                </td>
                <td class="actions-cell">
                  <div class="dropdown-wrap">
                    <button class="menu-trigger" (click)="toggleMenu(app._id, $event)">Actions</button>
                    <div class="dropdown-menu" *ngIf="openMenuId === app._id" (click)="$event.stopPropagation()">
                      <button type="button" (click)="startStatusUpdate(app)">Update Status</button>
                      <button type="button" (click)="viewApplicantDetails(app)">View Details</button>
                    </div>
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

    <div class="modal-backdrop" *ngIf="statusModalApp || detailModalApp" (click)="closeModals()"></div>

    <div class="modal-card glass-panel" *ngIf="statusModalApp">
      <div class="modal-header">
        <div>
          <h3 class="section-title">Update Applicant Status</h3>
          <p class="text-muted">{{ statusModalApp.student?.name }} for {{ statusModalApp.job?.title }}</p>
        </div>
        <button class="modal-close" type="button" (click)="closeModals()">×</button>
      </div>

      <div class="form-group">
        <label class="form-label">Status</label>
        <select class="form-control" [(ngModel)]="statusForm.status" name="status">
          <option value="Shortlisted">Short Listed</option>
          <option value="Interview Scheduled">Interview Scheduled</option>
          <option value="Accepted">Accept</option>
          <option value="Rejected">Reject</option>
        </select>
      </div>

      <div class="form-group" *ngIf="statusForm.status === 'Interview Scheduled'">
        <label class="form-label">Interview Date & Time</label>
        <input class="form-control" type="datetime-local" [(ngModel)]="statusForm.interviewDate" name="interviewDate">
      </div>

      <div class="modal-actions">
        <button class="btn-secondary" type="button" (click)="closeModals()">Cancel</button>
        <button class="btn-primary" type="button" (click)="submitStatusUpdate()" [disabled]="savingStatus">
          {{ savingStatus ? 'Saving...' : 'Save Status' }}
        </button>
      </div>
    </div>

    <div class="modal-card glass-panel details-modal" *ngIf="detailModalApp">
      <div class="modal-header">
        <div>
          <h3 class="section-title">Applicant Details</h3>
          <p class="text-muted">{{ detailModalApp.job?.title }} at {{ detailModalApp.company?.name }}</p>
        </div>
        <button class="modal-close" type="button" (click)="closeModals()">×</button>
      </div>

      <div class="detail-grid">
        <div class="detail-item"><span>Name</span><strong>{{ detailModalApp.student?.name || '-' }}</strong></div>
        <div class="detail-item"><span>Email</span><strong>{{ detailModalApp.student?.email || '-' }}</strong></div>
        <div class="detail-item"><span>Enrollment</span><strong>{{ detailModalApp.student?.enrollmentNumber || '-' }}</strong></div>
        <div class="detail-item"><span>Department</span><strong>{{ detailModalApp.student?.department || '-' }}</strong></div>
        <div class="detail-item"><span>Year / Semester</span><strong>{{ detailModalApp.student?.yearOrSemester || '-' }}</strong></div>
        <div class="detail-item"><span>Phone</span><strong>{{ detailModalApp.student?.phone || '-' }}</strong></div>
        <div class="detail-item"><span>CGPA</span><strong>{{ detailModalApp.student?.cgpa ?? '-' }}</strong></div>
        <div class="detail-item"><span>Backlogs</span><strong>{{ detailModalApp.student?.backlogs ?? '-' }}</strong></div>
        <div class="detail-item full-width"><span>Skills</span><strong>{{ formatSkills(detailModalApp.student?.skills) }}</strong></div>
      </div>

      <div class="modal-actions">
        <a *ngIf="getResumeUrl(detailModalApp)" [href]="getResumeUrl(detailModalApp)" target="_blank" rel="noopener" class="btn-secondary">View Resume</a>
        <button class="btn-primary" type="button" (click)="startStatusUpdate(detailModalApp)">Update Status</button>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Dashboard...</p>
    </div>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .welcome-section { display: flex; justify-content: space-between; align-items: center; padding: 2rem; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
    .text-muted { color: var(--text-muted); }
    .text-sm { font-size: 0.875rem; }
    .action-buttons { display: flex; gap: 1rem; }
    .section-copy { margin-top: 0.35rem; color: var(--text-muted); max-width: 700px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .stat-card { padding: 1.5rem; border-top: 4px solid transparent; }
    .stat-card.border-teal { border-top-color: var(--success); }
    .stat-card.border-purple { border-top-color: var(--accent-primary); }
    .stat-card.border-orange { border-top-color: var(--warning); }
    .stat-card.border-blue { border-top-color: #3b82f6; }
    .stat-title { font-size: 0.9rem; font-weight: 500; color: var(--text-secondary); margin-bottom: 0.5rem; }
    .stat-value { font-size: 2.5rem; font-weight: 700; }
    .text-teal { color: var(--success); }
    .text-purple { color: var(--accent-primary); }
    .text-orange { color: var(--warning); }
    .text-blue { color: #3b82f6; }
    .section-card { padding: 1.5rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
    .section-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }
    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 2px solid var(--border-color); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; background: var(--bg-tertiary); }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-size: 0.9rem; vertical-align: top; }
    .table tbody tr:hover td { background: var(--bg-primary); }
    .font-semibold { font-weight: 600; }
    .meta-line { font-size: 0.78rem; color: var(--text-muted); margin-top: 0.25rem; }
    .badge { display: inline-flex; padding: 0.25rem 0.6rem; border-radius: 999px; font-size: 0.75rem; font-weight: 600; }
    .badge-teal { background: #ecfdf5; color: #059669; border: 1px solid #10b98140; }
    .badge-danger { background: #fef2f2; color: #dc2626; border: 1px solid #ef444440; }
    .badge-orange { background: #fffbeb; color: #d97706; border: 1px solid #f59e0b40; }
    .badge-purple { background: #eef2ff; color: #4f46e5; border: 1px solid #6366f140; }
    .badge-blue { background: #eff6ff; color: #2563eb; border: 1px solid #3b82f640; }
    .interview-expired-notice { font-size: 0.7rem; color: #d97706; margin-top: 0.2rem; font-weight: 600; background: #fffbeb; padding: 0.2rem 0.5rem; border-radius: 6px; border: 1px solid #f59e0b40; }
    .actions-cell { position: relative; }
    .dropdown-wrap { position: relative; display: inline-block; }
    .menu-trigger { padding: 0.55rem 0.9rem; border-radius: 10px; border: 1px solid var(--border-color); background: white; font-weight: 600; color: var(--text-secondary); }
    .menu-trigger:hover { border-color: var(--accent-primary); color: var(--accent-primary); }
    .dropdown-menu { position: absolute; right: 0; top: calc(100% + 0.35rem); min-width: 180px; background: white; border: 1px solid var(--border-color); border-radius: 14px; box-shadow: var(--shadow-lg); padding: 0.35rem; z-index: 5; display: grid; }
    .dropdown-menu button { text-align: left; padding: 0.75rem 0.9rem; border-radius: 10px; color: var(--text-secondary); }
    .dropdown-menu button:hover { background: var(--bg-tertiary); color: var(--text-primary); }
    .link-primary { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
    .link-primary:hover { text-decoration: underline; }
    .message { padding: 0.75rem 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background-color: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background-color: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); z-index: 99; }
    .modal-card { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: min(92vw, 560px); background: white; z-index: 100; padding: 1.5rem; border-radius: 20px; box-shadow: var(--shadow-lg); }
    .details-modal { width: min(94vw, 760px); }
    .modal-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1.25rem; }
    .modal-close { font-size: 1.7rem; line-height: 1; color: var(--text-muted); }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; flex-wrap: wrap; }
    .detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.9rem; }
    .detail-item { padding: 0.9rem 1rem; border-radius: 14px; border: 1px solid var(--border-color); background: linear-gradient(180deg, #ffffff, #f8fafc); }
    .detail-item span { display: block; font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.3rem; letter-spacing: 0.08em; }
    .detail-item.full-width { grid-column: 1 / -1; }
    .empty-state { padding: 1rem 0; }
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 768px) {
      .detail-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CompanyDashboardComponent implements OnInit {
  user: AuthUser | null = null;
  jobs: any[] = [];
  applicants: CompanyApplicant[] = [];
  loading = true;
  savingStatus = false;
  successMsg = '';
  errorMsg = '';
  openMenuId: string | null = null;
  statusModalApp: CompanyApplicant | null = null;
  detailModalApp: CompanyApplicant | null = null;
  statusForm = {
    status: 'Shortlisted',
    interviewDate: '',
  };

  constructor(
    private authService: AuthService,
    private companyService: CompanyService
  ) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  @HostListener('document:click')
  closeMenuOnOutsideClick(): void {
    this.openMenuId = null;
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

  get interviewCount(): number {
    return this.applicants.filter(app => app.status === 'Interview Scheduled').length;
  }

  get acceptedCount(): number {
    return this.applicants.filter(app => app.status === 'Accepted' || app.status === 'Selected').length;
  }

  toggleMenu(appId: string, event: Event): void {
    event.stopPropagation();
    this.openMenuId = this.openMenuId === appId ? null : appId;
  }

  startStatusUpdate(app: CompanyApplicant): void {
    this.openMenuId = null;
    this.detailModalApp = null;
    this.statusModalApp = app;
    this.statusForm = {
      status: app.status === 'Selected' ? 'Accepted' : (app.status || 'Shortlisted'),
      interviewDate: app.interviewDate ? this.toDatetimeLocal(app.interviewDate) : '',
    };
  }

  viewApplicantDetails(app: CompanyApplicant): void {
    this.openMenuId = null;
    this.statusModalApp = null;
    this.detailModalApp = app;
  }

  submitStatusUpdate(): void {
    if (!this.statusModalApp) {
      return;
    }

    if (this.statusForm.status === 'Interview Scheduled' && !this.statusForm.interviewDate) {
      this.errorMsg = 'Please select interview date and time before scheduling.';
      return;
    }

    this.savingStatus = true;
    this.companyService.updateApplicantStatus(this.statusModalApp._id, {
      status: this.statusForm.status,
      interviewDate: this.statusForm.status === 'Interview Scheduled' ? this.statusForm.interviewDate : null,
    }).subscribe({
      next: () => {
        this.savingStatus = false;
        this.closeModals();
        this.successMsg = 'Applicant status updated successfully.';
        this.errorMsg = '';
        setTimeout(() => this.successMsg = '', 3000);
        this.loadDashboard();
      },
      error: (err) => {
        this.savingStatus = false;
        this.errorMsg = err.error?.message || 'Failed to update applicant status.';
      }
    });
  }

  closeModals(): void {
    this.statusModalApp = null;
    this.detailModalApp = null;
    this.openMenuId = null;
  }

  getStatusLabel(status: string): string {
    return status === 'Selected' ? 'Accepted' : status;
  }

  getStatusClass(status: string): string {
    if (status === 'Accepted' || status === 'Selected') {
      return 'badge-teal';
    }
    if (status === 'Rejected') {
      return 'badge-danger';
    }
    if (status === 'Interview Scheduled') {
      return 'badge-blue';
    }
    if (status === 'Shortlisted') {
      return 'badge-purple';
    }
    if (status === 'Pending') {
      return 'badge-orange';
    }
    return 'badge-orange';
  }

  getResumeUrl(app: CompanyApplicant | null): string {
    const resumeUrl = app?.student?.resumeUrl;
    if (!resumeUrl) {
      return '';
    }

    return resumeUrl.startsWith('http') ? resumeUrl : `http://localhost:5000${resumeUrl}`;
  }

  formatSkills(skills: string | string[] | undefined): string {
    if (!skills) {
      return '-';
    }

    return Array.isArray(skills) ? skills.join(', ') : skills;
  }

  toDatetimeLocal(value: string): string {
    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  }
}
