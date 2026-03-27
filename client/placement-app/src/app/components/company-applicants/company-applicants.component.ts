import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyApplicant, CompanyService } from '../../services/company.service';
import { CompanyNavbarComponent } from '../shared/company-navbar.component';

@Component({
  selector: 'app-company-applicants',
  standalone: true,
  imports: [CommonModule, FormsModule, CompanyNavbarComponent],
  template: `
    <app-company-navbar></app-company-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="page-head">
        <div>
          <h1 class="page-title">All Applicants</h1>
          <p class="text-muted">Review applications, view full student profiles, and manage shortlisting from one place.</p>
        </div>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">Applications List</h2>
          <div class="summary-pills">
            <span>{{ applicants.length }} total</span>
            <span>{{ shortlistedCount }} shortlisted</span>
            <span>{{ interviewCount }} interviews</span>
          </div>
        </div>

        <div class="table-container" *ngIf="applicants.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Student Details</th>
                <th>Job Applied For</th>
                <th>Resume</th>
                <th>Applied On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let app of applicants">
                <td>
                  <div class="font-semibold">{{ app.student?.name || 'Unknown' }}</div>
                  <div class="text-xs text-muted">{{ app.student?.department || 'N/A' }} | CGPA: {{ app.student?.cgpa ?? 'N/A' }}</div>
                  <div class="text-xs text-muted">{{ app.student?.email || 'N/A' }}</div>
                </td>
                <td>
                  <div class="font-semibold">{{ app.job?.title || 'Unknown' }}</div>
                  <div class="text-xs text-muted">{{ app.job?.type || 'Role' }}</div>
                </td>
                <td>
                  <a *ngIf="getResumeUrl(app)" [href]="getResumeUrl(app)" target="_blank" rel="noopener" class="link-primary text-sm font-semibold">View Resume</a>
                  <span *ngIf="!getResumeUrl(app)" class="text-muted text-sm">Not provided</span>
                </td>
                <td class="text-muted">{{ app.createdAt | date:'mediumDate' }}</td>
                <td>
                  <span class="badge" [ngClass]="getStatusClass(app.status)">{{ getStatusLabel(app.status) }}</span>
                  <div class="text-xs text-muted mt-1" *ngIf="app.interviewDate">Interview: {{ app.interviewDate | date:'medium' }}</div>
                  <div class="interview-expired-notice" *ngIf="app.status === 'Pending'">
                    Interview date has passed. Please update candidate status.
                  </div>
                </td>
                <td class="actions-cell">
                  <div class="dropdown-wrap">
                    <button class="menu-trigger" type="button" (click)="toggleMenu(app._id, $event)">Actions</button>
                    <div class="dropdown-menu" *ngIf="openMenuId === app._id" (click)="$event.stopPropagation()">
                      <button type="button" (click)="openStatusModal(app)">Update Status</button>
                      <button type="button" (click)="openDetailsModal(app)">View Details</button>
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
          <h3 class="section-title">Update Status</h3>
          <p class="text-muted">{{ statusModalApp.student?.name }} applied for {{ statusModalApp.job?.title }}</p>
        </div>
        <button class="modal-close" type="button" (click)="closeModals()">×</button>
      </div>

      <div class="form-group">
        <label class="form-label">Choose status</label>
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
          {{ savingStatus ? 'Saving...' : 'Save' }}
        </button>
      </div>
    </div>

    <div class="modal-card glass-panel details-modal" *ngIf="detailModalApp">
      <div class="modal-header">
        <div>
          <h3 class="section-title">Applicant Full Profile</h3>
          <p class="text-muted">{{ detailModalApp.student?.name }} for {{ detailModalApp.job?.title }}</p>
        </div>
        <button class="modal-close" type="button" (click)="closeModals()">×</button>
      </div>

      <div class="detail-grid">
        <div class="detail-item"><span>Name</span><strong>{{ detailModalApp.student?.name || '-' }}</strong></div>
        <div class="detail-item"><span>Email</span><strong>{{ detailModalApp.student?.email || '-' }}</strong></div>
        <div class="detail-item"><span>Phone</span><strong>{{ detailModalApp.student?.phone || '-' }}</strong></div>
        <div class="detail-item"><span>Enrollment</span><strong>{{ detailModalApp.student?.enrollmentNumber || '-' }}</strong></div>
        <div class="detail-item"><span>Department</span><strong>{{ detailModalApp.student?.department || '-' }}</strong></div>
        <div class="detail-item"><span>Year / Semester</span><strong>{{ detailModalApp.student?.yearOrSemester || '-' }}</strong></div>
        <div class="detail-item"><span>CGPA</span><strong>{{ detailModalApp.student?.cgpa ?? '-' }}</strong></div>
        <div class="detail-item"><span>Backlogs</span><strong>{{ detailModalApp.student?.backlogs ?? '-' }}</strong></div>
        <div class="detail-item full-width"><span>Skills</span><strong>{{ formatSkills(detailModalApp.student?.skills) }}</strong></div>
      </div>

      <div class="modal-actions">
        <a *ngIf="getResumeUrl(detailModalApp)" [href]="getResumeUrl(detailModalApp)" target="_blank" rel="noopener" class="btn-secondary">View Resume</a>
        <button class="btn-primary" type="button" (click)="openStatusModal(detailModalApp)">Update Status</button>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Applicants...</p>
    </div>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .page-head { margin-bottom: 1.5rem; }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .mt-1 { margin-top: 0.25rem; }
    .link-primary { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
    .link-primary:hover { text-decoration: underline; }
    .section-card { padding: 1.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; gap: 1rem; flex-wrap: wrap; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }
    .summary-pills { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .summary-pills span { padding: 0.45rem 0.8rem; border-radius: 999px; background: var(--bg-tertiary); color: var(--text-secondary); font-size: 0.8rem; font-weight: 600; }
    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }
    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 2px solid var(--border-color); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; background: var(--bg-tertiary); }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-size: 0.9rem; vertical-align: top; }
    .table tbody tr:hover td { background: var(--bg-primary); }
    .font-semibold { font-weight: 600; }
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: capitalize; }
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
    .dropdown-menu { position: absolute; right: 0; top: calc(100% + 0.35rem); min-width: 180px; background: white; border: 1px solid var(--border-color); border-radius: 14px; box-shadow: var(--shadow-lg); padding: 0.35rem; z-index: 6; display: grid; }
    .dropdown-menu button { text-align: left; padding: 0.75rem 0.9rem; border-radius: 10px; color: var(--text-secondary); }
    .dropdown-menu button:hover { background: var(--bg-tertiary); color: var(--text-primary); }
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
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 768px) {
      .detail-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CompanyApplicantsComponent implements OnInit {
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

  constructor(private companyService: CompanyService) {}

  ngOnInit(): void {
    this.loadApplicants();
  }

  @HostListener('document:click')
  closeMenuOnOutsideClick(): void {
    this.openMenuId = null;
  }

  get shortlistedCount(): number {
    return this.applicants.filter(app => app.status === 'Shortlisted').length;
  }

  get interviewCount(): number {
    return this.applicants.filter(app => app.status === 'Interview Scheduled').length;
  }

  loadApplicants(): void {
    this.companyService.getApplicants().subscribe({
      next: (res) => {
        this.applicants = res || [];
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Failed to load applicants';
        this.loading = false;
      }
    });
  }

  toggleMenu(appId: string, event: Event): void {
    event.stopPropagation();
    this.openMenuId = this.openMenuId === appId ? null : appId;
  }

  openStatusModal(app: CompanyApplicant): void {
    this.openMenuId = null;
    this.detailModalApp = null;
    this.statusModalApp = app;
    this.statusForm = {
      status: app.status === 'Selected' ? 'Accepted' : (app.status || 'Shortlisted'),
      interviewDate: app.interviewDate ? this.toDatetimeLocal(app.interviewDate) : '',
    };
  }

  openDetailsModal(app: CompanyApplicant): void {
    this.openMenuId = null;
    this.statusModalApp = null;
    this.detailModalApp = app;
  }

  submitStatusUpdate(): void {
    if (!this.statusModalApp) {
      return;
    }

    if (this.statusForm.status === 'Interview Scheduled' && !this.statusForm.interviewDate) {
      this.errorMsg = 'Please choose interview date and time.';
      return;
    }

    this.savingStatus = true;
    this.companyService.updateApplicantStatus(this.statusModalApp._id, {
      status: this.statusForm.status,
      interviewDate: this.statusForm.status === 'Interview Scheduled' ? this.statusForm.interviewDate : null,
    }).subscribe({
      next: () => {
        this.savingStatus = false;
        this.successMsg = 'Application status updated successfully.';
        this.errorMsg = '';
        setTimeout(() => this.successMsg = '', 3000);
        this.closeModals();
        this.loadApplicants();
      },
      error: (err) => {
        this.savingStatus = false;
        this.errorMsg = err.error?.message || 'Failed to update application';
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
    return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
  }
}
