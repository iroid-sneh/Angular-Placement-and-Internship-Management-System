import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CompanyService, Company } from '../../services/company.service';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h2>Company Management</h2>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="form-section">
        <h3>{{ editMode ? 'Edit Company' : 'Add Company' }}</h3>
        <form (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-group">
              <label>Company Name *</label>
              <input type="text" [(ngModel)]="company.name" name="name" required (input)="company.name = sanitizeText(company.name)" maxlength="100">
            </div>
            <div class="form-group">
              <label>HR Name *</label>
              <input type="text" [(ngModel)]="company.hrName" name="hrName" required (input)="company.hrName = sanitizeText(company.hrName)" maxlength="100">
            </div>
            <div class="form-group">
              <label>Email *</label>
              <input type="email" [(ngModel)]="company.email" name="email" required pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}">
            </div>
            <div class="form-group">
              <label>Location *</label>
              <input type="text" [(ngModel)]="company.location" name="location" required (input)="company.location = sanitizeText(company.location)" maxlength="100">
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">{{ editMode ? 'Update' : 'Add' }} Company</button>
            <button type="button" class="btn btn-secondary" *ngIf="editMode" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="table-section">
        <h3>Company List</h3>
        <table *ngIf="companies.length > 0">
          <thead>
            <tr>
              <th>Company Name</th>
              <th>HR Name</th>
              <th>Email</th>
              <th>Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of companies">
              <td>{{ c.name }}</td>
              <td>{{ c.hrName }}</td>
              <td>{{ c.email }}</td>
              <td>{{ c.location }}</td>
              <td>
                <button class="btn btn-sm btn-edit" (click)="onEdit(c)">Edit</button>
                <button class="btn btn-sm btn-delete" (click)="onDelete(c._id!)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p *ngIf="companies.length === 0">No companies found.</p>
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
    .form-group { display: flex; flex-direction: column; }
    .form-group label { font-weight: bold; margin-bottom: 5px; color: #555; }
    .form-group input { padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
    .form-actions { margin-top: 15px; display: flex; gap: 10px; }
    .btn { padding: 8px 20px; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; }
    .btn-primary { background: #3498db; color: #fff; }
    .btn-primary:hover { background: #2980b9; }
    .btn-secondary { background: #95a5a6; color: #fff; }
    .btn-sm { padding: 4px 12px; font-size: 12px; }
    .btn-edit { background: #f39c12; color: #fff; }
    .btn-delete { background: #e74c3c; color: #fff; margin-left: 5px; }
    .table-section { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f9fa; font-weight: bold; color: #555; }
    tr:hover { background: #f5f5f5; }
  `]
})
export class CompaniesComponent implements OnInit {
  companies: Company[] = [];
  company: Company = { name: '', hrName: '', email: '', location: '' };
  editMode = false;
  editId = '';
  successMsg = '';
  errorMsg = '';

  constructor(private companyService: CompanyService) {}

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.companyService.getAll().subscribe({
      next: (data) => this.companies = data,
      error: () => this.showError('Failed to load companies')
    });
  }

  onSubmit(): void {
    if (!this.company.name?.trim() || !this.company.hrName?.trim() || !this.company.email?.trim() || !this.company.location?.trim()) {
      this.showError('Please fill all required fields');
      return;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(this.company.email)) {
      this.showError('Please enter a valid email address');
      return;
    }
    this.company.name = this.company.name.trim();
    this.company.hrName = this.company.hrName.trim();
    this.company.email = this.company.email.trim().toLowerCase();
    this.company.location = this.company.location.trim();
    if (this.editMode) {
      this.companyService.update(this.editId, this.company).subscribe({
        next: () => { this.showSuccess('Company updated successfully'); this.resetForm(); this.loadCompanies(); },
        error: (err) => this.showError(err.error?.message || 'Failed to update company')
      });
    } else {
      this.companyService.create(this.company).subscribe({
        next: () => { this.showSuccess('Company added successfully'); this.resetForm(); this.loadCompanies(); },
        error: (err) => this.showError(err.error?.message || 'Failed to add company')
      });
    }
  }

  onEdit(c: Company): void {
    this.editMode = true;
    this.editId = c._id!;
    this.company = { name: c.name, hrName: c.hrName, email: c.email, location: c.location };
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this company?')) {
      this.companyService.delete(id).subscribe({
        next: () => { this.showSuccess('Company deleted successfully'); this.loadCompanies(); },
        error: () => this.showError('Failed to delete company')
      });
    }
  }

  cancelEdit(): void { this.resetForm(); }

  resetForm(): void {
    this.company = { name: '', hrName: '', email: '', location: '' };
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

  sanitizeText(value: string): string {
    return value.replace(/[<>]/g, '');
  }
}
