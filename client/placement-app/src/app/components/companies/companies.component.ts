import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AdminNavbarComponent } from '../shared/admin-navbar.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent, ConfirmDialogComponent],
  template: `
    <app-admin-navbar></app-admin-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="hero-card glass-panel">
        <div>
          <h1 class="page-title">Manage Companies</h1>
          <p class="page-subtitle">Maintain company profiles, review contact details, and remove companies with full cascading cleanup.</p>
        </div>
        <button class="btn-primary" (click)="toggleForm()" *ngIf="!showForm">Add Company</button>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="glass-panel section-card mb-4" *ngIf="showForm">
        <div class="section-header">
          <h2 class="section-title">{{ editMode ? 'Edit Company Profile' : 'Register New Company' }}</h2>
          <button class="btn-secondary" (click)="cancelEdit()">Close</button>
        </div>

        <form (ngSubmit)="onSubmit()" class="form-grid">
          <div class="form-group">
            <label class="form-label">Company Name *</label>
            <input type="text" class="form-control" [(ngModel)]="company.name" name="name" required>
          </div>
          <div class="form-group">
            <label class="form-label">HR Name *</label>
            <input type="text" class="form-control" [(ngModel)]="company.hrName" name="hrName" required>
          </div>
          <div class="form-group">
            <label class="form-label">Email Address *</label>
            <input type="email" class="form-control" [(ngModel)]="company.email" name="email" required>
          </div>
          <div class="form-group">
            <label class="form-label">Phone *</label>
            <input type="text" class="form-control" [(ngModel)]="company.phone" name="phone" required>
          </div>
          <div class="form-group full-width">
            <label class="form-label">Location *</label>
            <input type="text" class="form-control" [(ngModel)]="company.location" name="location" required>
          </div>

          <div class="form-actions full-width">
            <button type="submit" class="btn-primary" [disabled]="saving">
              {{ saving ? 'Saving...' : (editMode ? 'Update Company' : 'Register Company') }}
            </button>
            <button type="button" class="btn-secondary" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">Registered Companies</h2>
        </div>

        <div class="table-container" *ngIf="companies.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>HR Contact</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of companies">
                <td class="font-semibold">{{ c.name }}</td>
                <td>{{ c.hrName || '-' }}</td>
                <td class="text-xs font-mono">{{ c.email || 'N/A' }}</td>
                <td>{{ c.phone || '-' }}</td>
                <td>{{ c.location || '-' }}</td>
                <td>
                  <div class="action-btns">
                    <button class="btn-sm btn-edit" (click)="onEdit(c)">Edit</button>
                    <button class="btn-sm btn-delete" (click)="companyToDelete = c">Delete</button>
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

    <app-confirm-dialog
      [open]="!!companyToDelete"
      title="Delete Company Account?"
      message="This will remove the company profile, linked company user, every job posted by that company, and every application submitted on those jobs."
      confirmLabel="Delete Company"
      [danger]="true"
      (confirm)="confirmDelete()"
      (cancel)="companyToDelete = null">
    </app-confirm-dialog>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .hero-card { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 2rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .page-subtitle { margin: 0; color: var(--text-muted); }
    .mb-4 { margin-bottom: 1.5rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .font-mono { font-family: monospace; }
    .section-card { padding: 1.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
    .section-header { margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }
    .section-title { font-size: 1.25rem; font-weight: 700; color: var(--text-primary); }
    .message { padding: 0.85rem 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.95rem; }
    .success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem 1.5rem; }
    .full-width { grid-column: 1 / -1; }
    .form-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 2px solid var(--border-color); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; background: var(--bg-tertiary); }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-size: 0.9rem; }
    .table tbody tr:hover td { background: var(--bg-primary); }
    .font-semibold { font-weight: 600; }
    .action-btns { display: flex; gap: 0.5rem; flex-wrap: wrap; }
    .btn-sm { padding: 0.45rem 0.85rem; font-size: 0.8rem; border-radius: 10px; font-weight: 600; }
    .btn-edit { background: rgba(59, 130, 246, 0.1); color: #2563eb; }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 900px) {
      .form-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CompaniesComponent implements OnInit {
  companies: any[] = [];
  company: any = { name: '', hrName: '', email: '', phone: '', location: '' };
  loading = true;
  saving = false;
  showForm = false;
  editMode = false;
  editId = '';
  companyToDelete: any = null;
  successMsg = '';
  errorMsg = '';

  constructor(private adminService: AdminService) {}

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
    if (!this.company.name || !this.company.hrName || !this.company.email || !this.company.phone || !this.company.location) {
      this.showError('Please fill all required company fields.');
      return;
    }

    this.saving = true;
    const request$ = this.editMode
      ? this.adminService.updateCompany(this.editId, this.company)
      : this.adminService.createCompany(this.company);

    request$.subscribe({
      next: () => {
        this.showSuccess(this.editMode ? 'Company profile updated successfully.' : 'Company registered successfully.');
        this.resetForm();
        this.loadCompanies();
      },
      error: (err: any) => {
        this.saving = false;
        this.showError(err.error?.message || 'Failed to save company.');
      }
    });
  }

  onEdit(company: any): void {
    this.editMode = true;
    this.showForm = true;
    this.editId = company._id;
    this.company = {
      name: company.name || '',
      hrName: company.hrName || '',
      email: company.email || '',
      phone: company.phone || '',
      location: company.location || '',
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  confirmDelete(): void {
    if (!this.companyToDelete?._id) {
      return;
    }

    this.adminService.deleteCompany(this.companyToDelete._id).subscribe({
      next: () => {
        this.companyToDelete = null;
        this.showSuccess('Company deleted successfully.');
        this.loadCompanies();
      },
      error: (err: any) => {
        this.companyToDelete = null;
        this.showError(err.error?.message || 'Failed to delete company.');
      }
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  resetForm(): void {
    this.company = { name: '', hrName: '', email: '', phone: '', location: '' };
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
}
