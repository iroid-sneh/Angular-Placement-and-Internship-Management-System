import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyService } from '../../services/company.service';
import { CompanyNavbarComponent } from '../shared/company-navbar.component';

interface Job {
  _id?: string;
  companyId?: string;
  title: string;
  description: string;
  type: 'Job' | 'Internship';
  packageOrStipend: string;
  skills?: string[];
  eligibility?: string;
  lastDate?: string;
  status?: 'Open' | 'Closed';
  createdAt?: string;
}

@Component({
  selector: 'app-company-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, CompanyNavbarComponent],
  template: `
    <app-company-navbar></app-company-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="page-head">
        <div>
          <h1 class="page-title">Manage Jobs</h1>
          <p class="text-muted">Post new roles, update deadlines, and manually open or close listings when needed.</p>
        </div>
        <button class="btn-primary" (click)="toggleForm()" *ngIf="!showForm">Post New Job</button>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="glass-panel section-card mb-4" *ngIf="showForm">
        <div class="section-header">
          <h2 class="section-title">{{ editMode ? 'Edit Job' : 'Post New Job' }}</h2>
          <button class="btn-secondary" (click)="cancelEdit()">Close</button>
        </div>

        <form (ngSubmit)="onSubmit()" class="form-grid">
          <div class="form-group">
            <label class="form-label">Job Title *</label>
            <input type="text" class="form-control" [(ngModel)]="job.title" name="title" required>
          </div>

          <div class="form-group">
            <label class="form-label">Type *</label>
            <select class="form-control" [(ngModel)]="job.type" name="type" required>
              <option value="Job">Job</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Package/Stipend *</label>
            <input type="text" class="form-control" [(ngModel)]="job.packageOrStipend" name="packageOrStipend" required>
          </div>

          <div class="form-group">
            <label class="form-label">Status *</label>
            <select class="form-control" [(ngModel)]="job.status" name="status" required>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Last Date to Apply *</label>
            <input type="date" class="form-control" [(ngModel)]="job.lastDate" [min]="minDeadline" name="lastDate" required>
            <p class="helper-text">Past dates and today are blocked. The earliest allowed deadline is tomorrow.</p>
          </div>

          <div class="form-group full-width">
            <label class="form-label">Skills Required</label>
            <input type="text" class="form-control" [ngModel]="job.skills?.join(', ')" (ngModelChange)="setSkills($event)" name="skills" placeholder="e.g. React, Node.js">
          </div>

          <div class="form-group full-width">
            <label class="form-label">Eligibility Criteria *</label>
            <input type="text" class="form-control" [(ngModel)]="job.eligibility" name="eligibility" required placeholder="e.g. B.Tech CSE > 7.0 CGPA">
          </div>

          <div class="form-group full-width">
            <label class="form-label">Description *</label>
            <textarea class="form-control" [(ngModel)]="job.description" name="description" rows="4" required placeholder="Detailed job description..."></textarea>
          </div>

          <div class="form-actions full-width">
            <button type="submit" class="btn-primary" [disabled]="saving">
              {{ saving ? 'Saving...' : (editMode ? 'Update Job' : 'Post Job') }}
            </button>
            <button type="button" class="btn-secondary" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="glass-panel section-card">
        <div class="table-container" *ngIf="jobs.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Package/Stipend</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Skills</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let j of jobs">
                <td class="font-semibold">{{ j.title }}</td>
                <td>
                  <span class="badge" [ngClass]="j.type === 'Job' ? 'badge-teal' : 'badge-purple'">{{ j.type }}</span>
                </td>
                <td>{{ j.packageOrStipend }}</td>
                <td>
                  <div>{{ j.lastDate | date:'mediumDate' }}</div>
                  <div class="text-xs text-muted" *ngIf="isExpired(j)">Auto-closed after deadline</div>
                </td>
                <td>
                  <span class="badge" [ngClass]="j.status === 'Open' ? 'badge-teal' : 'badge-orange'">{{ j.status || 'Open' }}</span>
                </td>
                <td>
                  <div class="skills-tags">
                    <span class="skill-tag" *ngFor="let s of j.skills">{{ s }}</span>
                    <span class="text-muted" *ngIf="!j.skills || j.skills.length === 0">N/A</span>
                  </div>
                </td>
                <td>
                  <div class="action-btns">
                    <button class="btn-sm btn-edit" (click)="onEdit(j)">Edit</button>
                    <button class="btn-sm btn-status" (click)="toggleJobStatus(j)">
                      Mark {{ j.status === 'Open' ? 'Closed' : 'Open' }}
                    </button>
                    <button class="btn-sm btn-delete" (click)="openDeleteModal(j)">Delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="jobs.length === 0" class="empty-state text-muted text-center py-5">
          <p>No jobs posted yet.</p>
          <button class="btn-primary mt-2" (click)="toggleForm()">Post Your First Job</button>
        </div>
      </div>
    </div>

    <div class="modal-backdrop" *ngIf="jobToDelete" (click)="closeDeleteModal()"></div>
    <div class="modal-card glass-panel" *ngIf="jobToDelete">
      <div class="modal-header">
        <div>
          <h3 class="section-title">Delete Job Posting</h3>
          <p class="text-muted">This will remove the job and all linked applications.</p>
        </div>
        <button class="modal-close" type="button" (click)="closeDeleteModal()">×</button>
      </div>

      <div class="delete-summary">
        <strong>{{ jobToDelete.title }}</strong>
        <span>{{ jobToDelete.type }} • Deadline {{ jobToDelete.lastDate | date:'mediumDate' }}</span>
      </div>

      <div class="modal-actions">
        <button class="btn-secondary" type="button" (click)="closeDeleteModal()">Cancel</button>
        <button class="btn-danger" type="button" (click)="confirmDelete()" [disabled]="deleting">
          {{ deleting ? 'Deleting...' : 'Delete Job' }}
        </button>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Jobs...</p>
    </div>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .page-head { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-2 { margin-top: 0.5rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .section-card { padding: 1.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; gap: 1rem; flex-wrap: wrap; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }
    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem 1.5rem; }
    .full-width { grid-column: 1 / -1; }
    .helper-text { margin-top: 0.45rem; font-size: 0.82rem; color: var(--text-muted); }
    .form-actions { display: flex; gap: 0.75rem; align-items: center; }
    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 2px solid var(--border-color); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; background: var(--bg-tertiary); }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-size: 0.9rem; vertical-align: top; }
    .table tbody tr:hover td { background: var(--bg-primary); }
    .font-semibold { font-weight: 600; }
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .badge-teal { background: #ecfdf5; color: #059669; border: 1px solid #10b98140; }
    .badge-purple { background: #f5f3ff; color: #7c3aed; border: 1px solid #a78bfa40; }
    .badge-orange { background: #fffbeb; color: #d97706; border: 1px solid #f59e0b40; }
    .action-btns { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .btn-sm { padding: 0.45rem 0.8rem; font-size: 0.8rem; border-radius: 10px; border: 1px solid transparent; font-weight: 600; cursor: pointer; }
    .btn-edit { background: rgba(59, 130, 246, 0.1); color: #2563eb; }
    .btn-status { background: rgba(99, 102, 241, 0.1); color: #4f46e5; }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
    .skills-tags { display: flex; flex-wrap: wrap; gap: 0.25rem; max-width: 220px; }
    .skill-tag { font-size: 0.7rem; background: var(--bg-tertiary); padding: 0.25rem 0.45rem; border-radius: 999px; border: 1px solid var(--border-color); }
    .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45); z-index: 99; }
    .modal-card { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: min(92vw, 520px); background: white; z-index: 100; padding: 1.5rem; border-radius: 20px; box-shadow: var(--shadow-lg); }
    .modal-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1.25rem; }
    .modal-close { font-size: 1.7rem; line-height: 1; color: var(--text-muted); }
    .delete-summary { padding: 1rem 1.1rem; border: 1px solid var(--border-color); border-radius: 16px; background: #fff7ed; display: grid; gap: 0.35rem; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1.5rem; flex-wrap: wrap; }
    .btn-danger { background: var(--danger); color: white; padding: 0.65rem 1.2rem; border-radius: 10px; }
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 900px) {
      .form-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CompanyJobsComponent implements OnInit {
  jobs: Job[] = [];
  job: Job = this.createEmptyJob();
  minDeadline = this.getTomorrowDate();
  loading = true;
  saving = false;
  deleting = false;
  showForm = false;
  editMode = false;
  editId = '';
  jobToDelete: Job | null = null;
  successMsg = '';
  errorMsg = '';

  constructor(private companyService: CompanyService) {}

  ngOnInit(): void {
    this.loadJobs();
  }

  createEmptyJob(): Job {
    return {
      title: '',
      description: '',
      type: 'Job',
      packageOrStipend: '',
      status: 'Open',
      eligibility: '',
      skills: [],
      lastDate: '',
    };
  }

  getTomorrowDate(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }

  loadJobs(): void {
    this.loading = true;
    this.companyService.getJobs().subscribe({
      next: (res: any) => {
        this.jobs = Array.isArray(res) ? res : res.jobs || [];
        this.loading = false;
      },
      error: (err) => {
        this.showError(err.error?.message || 'Failed to load jobs');
        this.loading = false;
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  setSkills(val: string): void {
    this.job.skills = (val || '').split(',').map(skill => skill.trim()).filter(Boolean);
  }

  onSubmit(): void {
    if (!this.job.title || !this.job.description || !this.job.packageOrStipend || !this.job.eligibility || !this.job.lastDate) {
      this.showError('Please fill all required fields');
      return;
    }

    if (this.job.lastDate < this.minDeadline) {
      this.showError('Please select a valid future deadline.');
      return;
    }

    this.saving = true;

    const request$ = this.editMode
      ? this.companyService.updateJob(this.editId, this.job)
      : this.companyService.createJob(this.job);

    request$.subscribe({
      next: () => {
        this.showSuccess(this.editMode ? 'Job updated successfully' : 'Job posted successfully');
        this.resetForm();
        this.loadJobs();
      },
      error: (err) => {
        this.saving = false;
        this.showError(err.error?.message || 'Failed to save job');
      }
    });
  }

  onEdit(job: Job): void {
    this.editMode = true;
    this.showForm = true;
    this.editId = job._id || '';
    this.job = {
      ...job,
      lastDate: job.lastDate ? new Date(job.lastDate).toISOString().split('T')[0] : '',
      skills: job.skills || [],
      status: job.status || 'Open',
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  toggleJobStatus(job: Job): void {
    const nextStatus = job.status === 'Open' ? 'Closed' : 'Open';
    this.companyService.updateJob(job._id || '', { status: nextStatus }).subscribe({
      next: () => {
        this.showSuccess(`Job marked ${nextStatus.toLowerCase()}.`);
        this.loadJobs();
      },
      error: (err) => {
        this.showError(err.error?.message || 'Failed to update job status.');
      }
    });
  }

  openDeleteModal(job: Job): void {
    this.jobToDelete = job;
  }

  closeDeleteModal(): void {
    this.jobToDelete = null;
    this.deleting = false;
  }

  confirmDelete(): void {
    if (!this.jobToDelete?._id) {
      return;
    }

    this.deleting = true;
    this.companyService.deleteJob(this.jobToDelete._id).subscribe({
      next: () => {
        this.closeDeleteModal();
        this.showSuccess('Job deleted successfully');
        this.loadJobs();
      },
      error: (err) => {
        this.deleting = false;
        this.showError(err.error?.message || 'Failed to delete job');
      }
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  resetForm(): void {
    this.job = this.createEmptyJob();
    this.editMode = false;
    this.editId = '';
    this.showForm = false;
    this.saving = false;
  }

  isExpired(job: Job): boolean {
    if (!job.lastDate) {
      return false;
    }

    const deadline = new Date(job.lastDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);
    return deadline < today;
  }

  showSuccess(msg: string): void {
    this.successMsg = msg;
    this.errorMsg = '';
    this.saving = false;
    setTimeout(() => this.successMsg = '', 3000);
  }

  showError(msg: string): void {
    this.errorMsg = msg;
    this.successMsg = '';
    setTimeout(() => this.errorMsg = '', 3500);
  }
}
