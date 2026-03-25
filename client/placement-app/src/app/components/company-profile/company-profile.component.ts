import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Company, CompanyService } from '../../services/company.service';
import { CompanyNavbarComponent } from '../shared/company-navbar.component';

@Component({
  selector: 'app-company-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, CompanyNavbarComponent],
  template: `
    <app-company-navbar></app-company-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="hero-card glass-panel">
        <div>
          <h1 class="page-title">Company Profile</h1>
          <p class="text-muted">Update your company details, HR contact information, and public-facing presence.</p>
        </div>
        <div class="profile-pill">
          <span class="label">Login Email</span>
          <strong>{{ company.email }}</strong>
        </div>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="content-grid">
        <div class="glass-panel section-card">
          <div class="section-header">
            <h2 class="section-title">Edit Details</h2>
            <span class="text-muted text-sm">Email is locked and cannot be changed.</span>
          </div>

          <form class="form-grid" (ngSubmit)="saveProfile()">
            <div class="form-group">
              <label class="form-label">Company Name</label>
              <input class="form-control" type="text" [(ngModel)]="company.name" name="name" required>
            </div>

            <div class="form-group">
              <label class="form-label">HR Name</label>
              <input class="form-control" type="text" [(ngModel)]="company.hrName" name="hrName" required>
            </div>

            <div class="form-group">
              <label class="form-label">Phone</label>
              <input class="form-control" type="text" [(ngModel)]="company.phone" name="phone" required>
            </div>

            <div class="form-group">
              <label class="form-label">Location</label>
              <input class="form-control" type="text" [(ngModel)]="company.location" name="location" required>
            </div>

            <div class="form-group full-width">
              <label class="form-label">Email Address</label>
              <input class="form-control read-only" type="email" [ngModel]="company.email" name="email" readonly>
              <p class="helper-text">This email is tied to the company account and cannot be edited here.</p>
            </div>

            <div class="form-actions full-width">
              <button class="btn-primary" type="submit" [disabled]="saving">
                {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </form>
        </div>

        <div class="glass-panel section-card">
          <h2 class="section-title">Preview</h2>
          <div class="preview-list">
            <div class="preview-item">
              <span class="preview-label">Company</span>
              <strong>{{ company.name || '-' }}</strong>
            </div>
            <div class="preview-item">
              <span class="preview-label">HR Contact</span>
              <strong>{{ company.hrName || '-' }}</strong>
            </div>
            <div class="preview-item">
              <span class="preview-label">Phone</span>
              <strong>{{ company.phone || '-' }}</strong>
            </div>
            <div class="preview-item">
              <span class="preview-label">Location</span>
              <strong>{{ company.location || '-' }}</strong>
            </div>
            <div class="preview-item">
              <span class="preview-label">Email</span>
              <strong>{{ company.email || '-' }}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Company Profile...</p>
    </div>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .hero-card { padding: 2rem; margin-bottom: 2rem; display: flex; justify-content: space-between; gap: 1rem; align-items: center; flex-wrap: wrap; }
    .text-muted { color: var(--text-muted); }
    .text-sm { font-size: 0.875rem; }
    .profile-pill { background: var(--bg-tertiary); border: 1px solid var(--border-color); border-radius: 16px; padding: 1rem 1.25rem; min-width: 240px; }
    .profile-pill .label { display: block; font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.25rem; }
    .content-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 2rem; }
    .section-card { padding: 1.75rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .section-title { font-size: 1.25rem; font-weight: 700; color: var(--text-primary); }
    .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem 1.5rem; }
    .full-width { grid-column: 1 / -1; }
    .form-actions { display: flex; justify-content: flex-start; }
    .read-only { background: #f8fafc; color: var(--text-muted); cursor: not-allowed; }
    .helper-text { margin-top: 0.5rem; color: var(--text-muted); font-size: 0.85rem; }
    .preview-list { display: grid; gap: 1rem; }
    .preview-item { padding: 1rem 1.1rem; border: 1px solid var(--border-color); border-radius: 14px; background: linear-gradient(180deg, #ffffff, #f8fafc); }
    .preview-label { display: block; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted); margin-bottom: 0.35rem; }
    .message { padding: 0.85rem 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.95rem; }
    .success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 900px) {
      .content-grid { grid-template-columns: 1fr; }
      .form-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CompanyProfileComponent implements OnInit {
  company: Company = {
    name: '',
    hrName: '',
    email: '',
    location: '',
    phone: '',
  };
  loading = true;
  saving = false;
  successMsg = '';
  errorMsg = '';

  constructor(
    private companyService: CompanyService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.companyService.getProfile().subscribe({
      next: (company) => {
        this.company = company;
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = err.error?.message || 'Failed to load company profile.';
        this.loading = false;
      }
    });
  }

  saveProfile(): void {
    this.saving = true;
    this.companyService.updateProfile({
      name: this.company.name,
      hrName: this.company.hrName,
      phone: this.company.phone,
      location: this.company.location,
    }).subscribe({
      next: (company) => {
        this.company = { ...company };
        this.authService.updateCurrentUser({ name: company.name });
        this.saving = false;
        this.successMsg = 'Company profile updated successfully.';
        this.errorMsg = '';
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err.error?.message || 'Failed to update company profile.';
        this.successMsg = '';
      }
    });
  }
}
