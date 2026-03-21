import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

interface Job {
  _id?: string;
  companyId: string;
  title: string;
  description: string;
  type: 'Job' | 'Internship';
  packageOrStipend: string;
}

@Component({
  selector: 'app-company-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h2>Manage Jobs</h2>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="form-section">
        <h3>{{ editMode ? 'Edit Job' : 'Post New Job' }}</h3>
        <form (ngSubmit)="onSubmit()">
          <div class="form-grid">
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
            <button type="submit" class="btn btn-primary">{{ editMode ? 'Update' : 'Post' }} Job</button>
            <button type="button" class="btn btn-secondary" *ngIf="editMode" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="table-section">
        <h3>Your Job Listings</h3>
        <table *ngIf="jobs.length > 0">
          <thead>
            <tr>
              <th>Title</th>
              <th>Type</th>
              <th>Package/Stipend</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let j of jobs">
              <td>{{ j.title }}</td>
              <td><span class="badge" [class.badge-job]="j.type === 'Job'" [class.badge-intern]="j.type === 'Internship'">{{ j.type }}</span></td>
              <td>{{ j.packageOrStipend }}</td>
              <td>{{ j.description.length > 50 ? (j.description | slice:0:50) + '...' : j.description }}</td>
              <td>
                <button class="btn btn-sm btn-edit" (click)="onEdit(j)">Edit</button>
                <button class="btn btn-sm btn-delete" (click)="onDelete(j._id!)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p *ngIf="jobs.length === 0">No jobs posted yet.</p>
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
export class CompanyJobsComponent implements OnInit {
  jobs: Job[] = [];
  job: Job = { companyId: '', title: '', description: '', type: 'Job', packageOrStipend: '' };
  editMode = false;
  editId = '';
  successMsg = '';
  errorMsg = '';
  private apiUrl = 'http://localhost:5000/api/jobs';

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    if (user?.profileId) {
      this.job.companyId = user.profileId;
    }
    this.loadJobs();
  }

  loadJobs(): void {
    this.http.get<Job[]>(this.apiUrl).subscribe({
      next: (data) => {
        const profileId = this.authService.getUser()?.profileId;
        this.jobs = data.filter(j => {
          const cId = typeof j.companyId === 'object' ? (j.companyId as any)._id : j.companyId;
          return cId === profileId;
        });
      },
      error: () => this.showError('Failed to load jobs')
    });
  }

  onSubmit(): void {
    if (!this.job.title || !this.job.description || !this.job.type || !this.job.packageOrStipend) {
      this.showError('Please fill all required fields');
      return;
    }
    if (this.editMode) {
      this.http.put(`${this.apiUrl}/${this.editId}`, this.job).subscribe({
        next: () => { this.showSuccess('Job updated'); this.resetForm(); this.loadJobs(); },
        error: (err) => this.showError(err.error?.message || 'Failed to update job')
      });
    } else {
      this.http.post(this.apiUrl, this.job).subscribe({
        next: () => { this.showSuccess('Job posted'); this.resetForm(); this.loadJobs(); },
        error: (err) => this.showError(err.error?.message || 'Failed to post job')
      });
    }
  }

  onEdit(j: Job): void {
    this.editMode = true;
    this.editId = j._id!;
    this.job = { companyId: this.authService.getUser()?.profileId || '', title: j.title, description: j.description, type: j.type, packageOrStipend: j.packageOrStipend };
  }

  onDelete(id: string): void {
    if (confirm('Delete this job?')) {
      this.http.delete(`${this.apiUrl}/${id}`).subscribe({
        next: () => { this.showSuccess('Job deleted'); this.loadJobs(); },
        error: () => this.showError('Failed to delete job')
      });
    }
  }

  cancelEdit(): void { this.resetForm(); }

  resetForm(): void {
    this.job = { companyId: this.authService.getUser()?.profileId || '', title: '', description: '', type: 'Job', packageOrStipend: '' };
    this.editMode = false;
    this.editId = '';
  }

  showSuccess(msg: string): void { this.successMsg = msg; this.errorMsg = ''; setTimeout(() => this.successMsg = '', 3000); }
  showError(msg: string): void { this.errorMsg = msg; this.successMsg = ''; setTimeout(() => this.errorMsg = '', 3000); }
}
