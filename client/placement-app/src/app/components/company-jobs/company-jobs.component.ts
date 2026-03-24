import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CompanyService } from '../../services/company.service';
import { AuthService } from '../../services/auth.service';

interface Job {
  _id?: string;
  companyId?: string;
  title: string;
  description: string;
  type: 'Job' | 'Internship';
  packageOrStipend: string;
  skills?: string[];
  eligibility?: string;
  lastDate?: Date;
  status?: 'Open' | 'Closed';
}

@Component({
  selector: 'app-company-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Company</div>
        <div class="nav-links">
          <a routerLink="/company/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/company/company-jobs" class="nav-link active">Jobs</a>
          <a routerLink="/company/applicants" class="nav-link">Applicants</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">Manage Jobs</h1>
        <button class="btn-primary" (click)="toggleForm()" *ngIf="!showForm">Post New Job</button>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <!-- Job Form -->
      <div class="glass-panel section-card mb-4" *ngIf="showForm">
        <div class="section-header">
          <h2 class="section-title">{{ editMode ? 'Edit Job' : 'Post New Job' }}</h2>
          <button class="btn-secondary btn-sm" (click)="cancelEdit()">Close</button>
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
            <label class="form-label">Last Date to Apply</label>
            <input type="date" class="form-control" [ngModel]="job.lastDate | date:'yyyy-MM-dd'" (ngModelChange)="job.lastDate=$event" name="lastDate">
          </div>
          <div class="form-group full-width">
            <label class="form-label">Skills Required (comma separated)</label>
            <input type="text" class="form-control" [ngModel]="job.skills?.join(', ')" (ngModelChange)="setSkills($event)" name="skills" placeholder="e.g. React, Node.js">
          </div>
          <div class="form-group full-width">
            <label class="form-label">Eligibility Criteria</label>
            <input type="text" class="form-control" [(ngModel)]="job.eligibility" name="eligibility" placeholder="e.g. B.Tech CSE > 7.0 CGPA">
          </div>
          <div class="form-group full-width">
            <label class="form-label">Description *</label>
            <textarea class="form-control" [(ngModel)]="job.description" name="description" rows="4" required placeholder="Detailed job description..."></textarea>
          </div>
          
          <div class="form-actions mt-4 full-width">
            <button type="submit" class="btn-primary" [disabled]="saving">
              {{ saving ? 'Saving...' : (editMode ? 'Update Job' : 'Post Job') }}
            </button>
            <button type="button" class="btn-secondary ml-2" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Job List -->
      <div class="glass-panel section-card">
        <div class="table-container" *ngIf="jobs.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Package/Stipend</th>
                <th>Skills</th>
                <th>Posted On</th>
                <th>Status</th>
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
                  <div class="skills-tags">
                    <span class="skill-tag" *ngFor="let s of j.skills">{{ s }}</span>
                    <span class="text-muted" *ngIf="!j.skills || j.skills.length === 0">N/A</span>
                  </div>
                </td>
                <td class="text-muted">{{ j.createdAt | date:'mediumDate' }}</td>
                <td>
                  <span class="badge" [ngClass]="j.status === 'Open' ? 'badge-teal' : 'badge-orange'">{{ j.status || 'Open' }}</span>
                </td>
                <td>
                  <div class="action-btns">
                    <button class="btn-sm btn-edit" (click)="onEdit(j)">Edit</button>
                    <button class="btn-sm btn-delete" (click)="onDelete(j._id!)">Delete</button>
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
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Jobs...</p>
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
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-4 { margin-top: 1.5rem; }
    .mt-2 { margin-top: 0.5rem; }
    .ml-2 { margin-left: 0.5rem; }
    
    .section-card { padding: 1.5rem; margin-bottom: 2rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }

    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .full-width { grid-column: 1 / -1; }
    .form-actions { display: flex; align-items: center; }

    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-secondary); font-weight: 500; font-size: 0.875rem; }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid rgba(255,255,255,0.05); color: var(--text-primary); font-size: 0.9rem; }
    .table tbody tr:hover td { background: rgba(255,255,255,0.02); }
    
    .font-semibold { font-weight: 600; }
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .badge-teal { background: rgba(16, 185, 129, 0.2); color: var(--success); }
    .badge-purple { background: rgba(99, 102, 241, 0.2); color: var(--accent-primary); }
    .badge-orange { background: rgba(245, 158, 11, 0.2); color: var(--warning); }
    
    .action-btns { display: flex; gap: 0.5rem; }
    .btn-edit { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
    .btn-edit:hover { background: #3b82f6; color: white; }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
    .btn-delete:hover { background: var(--danger); color: white; }

    .skills-tags { display: flex; flex-wrap: wrap; gap: 0.25rem; max-width: 200px; }
    .skill-tag { font-size: 0.7rem; background: rgba(255,255,255,0.05); padding: 2px 6px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1); }
    
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class CompanyJobsComponent implements OnInit {
  jobs: any[] = [];
  job: Job = { title: '', description: '', type: 'Job', packageOrStipend: '', status: 'Open', eligibility: '', lastDate: undefined };
  
  loading = true;
  saving = false;
  showForm = false;
  editMode = false;
  editId = '';
  
  successMsg = '';
  errorMsg = '';

  constructor(
    private companyService: CompanyService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.loading = true;
    this.companyService.getJobs().subscribe({
      next: (res: any) => {
        // Handle MERN wrapped responses securely.
        this.jobs = Array.isArray(res) ? res : res.jobs || [];
        this.loading = false;
      },
      error: () => {
        this.showError('Failed to load jobs');
        this.loading = false;
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  setSkills(val: string): void {
    if (!val) {
      this.job.skills = [];
      return;
    }
    this.job.skills = val.split(',').map(s => s.trim()).filter(x => x.length > 0);
  }

  onSubmit(): void {
    if (!this.job.title || !this.job.description || !this.job.type || !this.job.packageOrStipend || !this.job.eligibility || !this.job.lastDate) {
      this.showError('Please fill all required fields');
      return;
    }
    
    this.saving = true;
    if (this.editMode) {
      this.companyService.updateJob(this.editId, this.job).subscribe({
        next: () => {
          this.showSuccess('Job updated successfully');
          this.resetForm();
          this.loadJobs();
        },
        error: (err) => {
          this.saving = false;
          this.showError(err.error?.message || 'Failed to update job');
        }
      });
    } else {
      this.companyService.createJob(this.job).subscribe({
        next: () => {
          this.showSuccess('Job posted successfully');
          this.resetForm();
          this.loadJobs();
        },
        error: (err) => {
          this.saving = false;
          this.showError(err.error?.message || 'Failed to post job');
        }
      });
    }
  }

  onEdit(j: any): void {
    this.editMode = true;
    this.showForm = true;
    this.editId = j._id;
    this.job = { ...j };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this job posting? This cannot be undone.')) {
      this.companyService.deleteJob(id).subscribe({
        next: () => {
          this.showSuccess('Job deleted successfully');
          this.loadJobs();
        },
        error: () => this.showError('Failed to delete job')
      });
    }
  }

  cancelEdit(): void {
    this.resetForm();
  }

  resetForm(): void {
    this.job = { title: '', description: '', type: 'Job', packageOrStipend: '', status: 'Open', eligibility: '', lastDate: undefined };
    this.editMode = false;
    this.editId = '';
    this.showForm = false;
    this.saving = false;
  }

  showSuccess(msg: string): void { 
    this.successMsg = msg; 
    this.errorMsg = ''; 
    setTimeout(() => this.successMsg = '', 3000); 
  }
  
  showError(msg: string): void { 
    this.errorMsg = msg; 
    this.successMsg = ''; 
    setTimeout(() => this.errorMsg = '', 3000); 
  }

  logout(): void {
    this.authService.logout();
  }
}
