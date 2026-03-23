import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Admin</div>
        <div class="nav-links">
          <a routerLink="/admin/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/admin/students" class="nav-link">Students</a>
          <a routerLink="/admin/companies" class="nav-link active">Companies</a>
          <a routerLink="/admin/jobs" class="nav-link">Jobs</a>
          <a routerLink="/admin/applications" class="nav-link">Applications</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">Manage Companies</h1>
        <button class="btn-primary" (click)="toggleForm()" *ngIf="!showForm">Add New Company</button>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <!-- Add/Edit Form -->
      <div class="glass-panel section-card mb-4" *ngIf="showForm">
        <div class="section-header">
          <h2 class="section-title">{{ editMode ? 'Edit Company Profile' : 'Register New Company' }}</h2>
          <button class="btn-secondary btn-sm" (click)="cancelEdit()">Close</button>
        </div>
        
        <form (ngSubmit)="onSubmit()" class="form-grid">
          <div class="form-group half">
            <label class="form-label">Company Name *</label>
            <input type="text" class="form-control" [(ngModel)]="company.name" name="name" required>
          </div>
          <div class="form-group half">
            <label class="form-label">Email Address *</label>
            <input type="email" class="form-control" [(ngModel)]="company.email" name="email" required>
          </div>
          <div class="form-group half" *ngIf="!editMode">
            <label class="form-label">Temporary Password *</label>
            <input type="password" class="form-control" [(ngModel)]="company.password" name="password" required>
          </div>
          <div class="form-group half">
            <label class="form-label">Website</label>
            <input type="url" class="form-control" [(ngModel)]="company.website" name="website" placeholder="https://">
          </div>
          <div class="form-group full-width">
            <label class="form-label">Industry</label>
            <input type="text" class="form-control" [(ngModel)]="company.industry" name="industry" placeholder="e.g. Software, Finance">
          </div>
          <div class="form-group full-width">
            <label class="form-label">Description</label>
            <textarea class="form-control" [(ngModel)]="company.description" name="description" rows="3"></textarea>
          </div>
          
          <div class="form-actions mt-4 full-width">
            <button type="submit" class="btn-primary" [disabled]="saving">
              {{ saving ? 'Saving...' : (editMode ? 'Update Company' : 'Register Company') }}
            </button>
            <button type="button" class="btn-secondary ml-2" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Companies List -->
      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">Registered Companies</h2>
        </div>
        
        <div class="table-container" *ngIf="companies.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Industry</th>
                <th>Website</th>
                <th>HR Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of companies">
                <td class="font-semibold">{{ c.name }}</td>
                <td>{{ c.industry || 'Not specified' }}</td>
                <td>
                  <a *ngIf="c.website" [href]="c.website" target="_blank" class="link-primary">{{ c.website }}</a>
                  <span *ngIf="!c.website" class="text-muted">-</span>
                </td>
                <td class="text-xs font-mono">{{ c.email || c.user?.email || 'N/A' }}</td>
                <td>
                  <div class="action-btns">
                    <button class="btn-sm btn-edit" (click)="onEdit(c)">Edit</button>
                    <button class="btn-sm btn-delete" (click)="onDelete(c._id)">Delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div *ngIf="companies.length === 0" class="empty-state text-muted text-center py-4">
          <p>No companies currently registered.</p>
        </div>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Companies Data...</p>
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
    .ml-2 { margin-left: 0.5rem; }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .font-mono { font-family: monospace; }
    .link-primary { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
    .link-primary:hover { text-decoration: underline; }

    .section-card { padding: 1.5rem; margin-bottom: 2rem; }
    .section-header { margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }

    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    .full-width { grid-column: 1 / -1; }
    
    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-secondary); font-weight: 500; font-size: 0.875rem; }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid rgba(255,255,255,0.05); color: var(--text-primary); font-size: 0.9rem; }
    .table tbody tr:hover td { background: rgba(255,255,255,0.02); }
    
    .font-semibold { font-weight: 600; }
    
    .action-btns { display: flex; gap: 0.5rem; }
    .btn-edit { background: rgba(59, 130, 246, 0.1); color: #3b82f6; border: none; padding: 0.3rem 0.8rem; border-radius: var(--radius-sm); font-weight: 600; font-size: 0.75rem; cursor: pointer; transition: 0.2s; }
    .btn-edit:hover { background: #3b82f6; color: white; }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: none; padding: 0.3rem 0.8rem; border-radius: var(--radius-sm); font-weight: 600; font-size: 0.75rem; cursor: pointer; transition: 0.2s; }
    .btn-delete:hover { background: var(--danger); color: white; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class CompaniesComponent implements OnInit {
  companies: any[] = [];
  company: any = { name: '', description: '', website: '', industry: '', email: '', password: '' };
  
  loading = true;
  saving = false;
  showForm = false;
  editMode = false;
  editId = '';
  
  successMsg = '';
  errorMsg = '';

  constructor(
    private adminService: AdminService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.adminService.getCompanies().subscribe({
      next: (res: any) => {
        this.companies = Array.isArray(res) ? res : res.companies || [];
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load companies';
        this.loading = false;
      }
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) this.resetForm();
  }

  onSubmit(): void {
    if (!this.company.name || !this.company.email) {
      this.showError('Name and Email are required.');
      return;
    }
    if (!this.editMode && !this.company.password) {
      this.showError('Password is required for new registration.');
      return;
    }

    this.saving = true;
    if (this.editMode) {
      this.adminService.updateCompany(this.editId, this.company).subscribe({
        next: () => {
          this.showSuccess('Company profile updated successfully.');
          this.resetForm();
          this.loadCompanies();
        },
        error: (err: any) => {
          this.saving = false;
          this.showError(err.error?.message || 'Failed to update company.');
        }
      });
    } else {
      this.adminService.createCompany(this.company).subscribe({
        next: () => {
          this.showSuccess('Company registered successfully.');
          this.resetForm();
          this.loadCompanies();
        },
        error: (err: any) => {
          this.saving = false;
          this.showError(err.error?.message || 'Failed to register company.');
        }
      });
    }
  }

  onEdit(c: any): void {
    this.editMode = true;
    this.showForm = true;
    this.editId = c._id;
    this.company = { ...c };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this company account including ALL their data and jobs?')) {
      this.adminService.deleteCompany(id).subscribe({
        next: () => {
          this.showSuccess('Company deleted successfully.');
          this.loadCompanies();
        },
        error: (err: any) => {
          this.showError(err.error?.message || 'Failed to delete company.');
        }
      });
    }
  }

  cancelEdit(): void {
    this.resetForm();
  }

  resetForm(): void {
    this.company = { name: '', description: '', website: '', industry: '', email: '', password: '' };
    this.editMode = false;
    this.editId = '';
    this.showForm = false;
    this.saving = false;
  }

  showSuccess(msg: string): void {
    this.successMsg = msg;
    setTimeout(() => this.successMsg = '', 3000);
  }

  showError(msg: string): void {
    this.errorMsg = msg;
    setTimeout(() => this.errorMsg = '', 3000);
  }

  logout(): void {
    this.authService.logout();
  }
}
