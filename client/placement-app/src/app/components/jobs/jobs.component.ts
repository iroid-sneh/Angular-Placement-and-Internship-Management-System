import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { JobService, Job } from '../../services/job.service';
import { CompanyService, Company } from '../../services/company.service';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h2>Job Management</h2>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="form-section">
        <h3>{{ editMode ? 'Edit Job' : 'Create Job' }}</h3>
        <form (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-group">
              <label>Company *</label>
              <select [(ngModel)]="job.companyId" name="companyId" required>
                <option value="">Select Company</option>
                <option *ngFor="let c of companies" [value]="c._id">{{ c.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Job Title *</label>
              <input type="text" [(ngModel)]="job.title" name="title" required>
            </div>
            <div class="form-group">
              <label>Type *</label>
              <select [(ngModel)]="job.type" name="type" required>
                <option value="">Select Type</option>
                <option value="Job">Job</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
            <div class="form-group">
              <label>Package/Stipend *</label>
              <input type="text" [(ngModel)]="job.packageOrStipend" name="packageOrStipend" required>
            </div>
            <div class="form-group full-width">
              <label>Description *</label>
              <textarea [(ngModel)]="job.description" name="description" rows="3" required></textarea>
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">{{ editMode ? 'Update' : 'Create' }} Job</button>
            <button type="button" class="btn btn-secondary" *ngIf="editMode" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="table-section">
        <h3>Job Listings</h3>
        <table *ngIf="jobs.length > 0">
          <thead>
            <tr>
              <th>Title</th>
              <th>Company</th>
              <th>Type</th>
              <th>Package/Stipend</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let j of jobs">
              <td>{{ j.title }}</td>
              <td>{{ getCompanyName(j.companyId) }}</td>
              <td><span class="badge" [class.badge-job]="j.type === 'Job'" [class.badge-intern]="j.type === 'Internship'">{{ j.type }}</span></td>
              <td>{{ j.packageOrStipend }}</td>
              <td>{{ j.description | slice:0:50 }}{{ j.description.length > 50 ? '...' : '' }}</td>
              <td>
                <button class="btn btn-sm btn-edit" (click)="onEdit(j)">Edit</button>
                <button class="btn btn-sm btn-delete" (click)="onDelete(j._id!)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p *ngIf="jobs.length === 0">No jobs found.</p>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 20px; }
    h2 { color: #2c3e50; margin-bottom: 20px; }
    h3 { color: #34495e; margin-bottom: 15px; }
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 15px; }
    .success { background: #d4edda; color: #155724; }
    .error { background: #f8d7da; color: #721c24; }
    .form-section { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 20px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
    .full-width { grid-column: 1 / -1; }
    .form-group { display: flex; flex-direction: column; }
    .form-group label { font-weight: bold; margin-bottom: 5px; color: #555; }
    .form-group input, .form-group select, .form-group textarea { padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; font-family: inherit; }
    .form-actions { margin-top: 15px; display: flex; gap: 10px; }
    .btn { padding: 8px 20px; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; }
    .btn-primary { background: #3498db; color: #fff; }
    .btn-secondary { background: #95a5a6; color: #fff; }
    .btn-sm { padding: 4px 12px; font-size: 12px; }
    .btn-edit { background: #f39c12; color: #fff; }
    .btn-delete { background: #e74c3c; color: #fff; margin-left: 5px; }
    .badge { padding: 3px 10px; border-radius: 12px; font-size: 12px; color: #fff; }
    .badge-job { background: #27ae60; }
    .badge-intern { background: #8e44ad; }
    .table-section { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f9fa; font-weight: bold; color: #555; }
    tr:hover { background: #f5f5f5; }
  `]
})
export class JobsComponent implements OnInit {
  jobs: Job[] = [];
  companies: Company[] = [];
  job: Job = { companyId: '', title: '', description: '', type: 'Job', packageOrStipend: '' };
  editMode = false;
  editId = '';
  successMsg = '';
  errorMsg = '';

  constructor(private jobService: JobService, private companyService: CompanyService) {}

  ngOnInit(): void {
    this.loadJobs();
    this.loadCompanies();
  }

  loadJobs(): void {
    this.jobService.getAll().subscribe({
      next: (data) => this.jobs = data,
      error: () => this.showError('Failed to load jobs')
    });
  }

  loadCompanies(): void {
    this.companyService.getAll().subscribe({
      next: (data) => this.companies = data,
      error: () => this.showError('Failed to load companies')
    });
  }

  getCompanyName(companyId: any): string {
    if (typeof companyId === 'object' && companyId?.name) return companyId.name;
    const company = this.companies.find(c => c._id === companyId);
    return company ? company.name : 'Unknown';
  }

  onSubmit(): void {
    if (!this.job.companyId || !this.job.title || !this.job.description || !this.job.type || !this.job.packageOrStipend) {
      this.showError('Please fill all required fields');
      return;
    }
    if (this.editMode) {
      this.jobService.update(this.editId, this.job).subscribe({
        next: () => { this.showSuccess('Job updated successfully'); this.resetForm(); this.loadJobs(); },
        error: (err) => this.showError(err.error?.message || 'Failed to update job')
      });
    } else {
      this.jobService.create(this.job).subscribe({
        next: () => { this.showSuccess('Job created successfully'); this.resetForm(); this.loadJobs(); },
        error: (err) => this.showError(err.error?.message || 'Failed to create job')
      });
    }
  }

  onEdit(j: Job): void {
    this.editMode = true;
    this.editId = j._id!;
    const companyId = typeof j.companyId === 'object' ? (j.companyId as any)._id : j.companyId;
    this.job = { companyId, title: j.title, description: j.description, type: j.type, packageOrStipend: j.packageOrStipend };
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this job?')) {
      this.jobService.delete(id).subscribe({
        next: () => { this.showSuccess('Job deleted successfully'); this.loadJobs(); },
        error: () => this.showError('Failed to delete job')
      });
    }
  }

  cancelEdit(): void { this.resetForm(); }

  resetForm(): void {
    this.job = { companyId: '', title: '', description: '', type: 'Job', packageOrStipend: '' };
    this.editMode = false;
    this.editId = '';
  }

  showSuccess(msg: string): void {
    this.successMsg = msg; this.errorMsg = '';
    setTimeout(() => this.successMsg = '', 3000);
  }

  showError(msg: string): void {
    this.errorMsg = msg; this.successMsg = '';
    setTimeout(() => this.errorMsg = '', 3000);
  }
}
