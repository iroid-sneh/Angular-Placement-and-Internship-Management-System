import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Admin</div>
        <div class="nav-links">
          <a routerLink="/admin/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/admin/students" class="nav-link active">Students</a>
          <a routerLink="/admin/companies" class="nav-link">Companies</a>
          <a routerLink="/admin/jobs" class="nav-link">Jobs</a>
          <a routerLink="/admin/applications" class="nav-link">Applications</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">Manage Students</h1>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">Registered Students</h2>
        </div>
        
        <div class="table-container" *ngIf="students.length > 0">
          <table class="table">
            <thead>
              <tr>
                <th>Registration ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Year</th>
                <th>CGPA</th>
                <th>Resume</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of students">
                <td class="font-mono text-xs text-muted">{{ s.email || s.user?.email || 'N/A' }}</td>
                <td class="font-semibold">{{ s.name }}</td>
                <td>{{ s.department }}</td>
                <td>{{ s.year }}</td>
                <td>
                  <span class="badge" [ngClass]="s.cgpa >= 7.5 ? 'badge-teal' : (s.cgpa >= 6.0 ? 'badge-orange' : 'badge-danger')">
                    {{ s.cgpa }}
                  </span>
                </td>
                <td>
                  <a *ngIf="s.resume" [href]="'http://localhost:5000/uploads/resumes/' + s.resume" target="_blank" class="link-primary text-sm font-semibold">View PDF</a>
                  <span *ngIf="!s.resume" class="text-muted text-sm">Not provided</span>
                </td>
                <td>
                  <div class="action-btns">
                    <button class="btn-sm btn-delete" (click)="onDelete(s._id)">Delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <div *ngIf="students.length === 0" class="empty-state text-muted text-center py-5">
          <p>No students registered yet.</p>
        </div>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Students...</p>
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
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .font-mono { font-family: monospace; }
    .link-primary { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
    .link-primary:hover { text-decoration: underline; }

    .section-card { padding: 1.5rem; margin-bottom: 2rem; }
    .section-header { margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }

    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-secondary); font-weight: 500; font-size: 0.875rem; }
    .table td { padding: 1rem 1.25rem; border-bottom: 1px solid rgba(255,255,255,0.05); color: var(--text-primary); font-size: 0.9rem; }
    .table tbody tr:hover td { background: rgba(255,255,255,0.02); }
    
    .font-semibold { font-weight: 600; }
    
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: capitalize; }
    .badge-teal { background: rgba(16, 185, 129, 0.2); color: var(--success); }
    .badge-danger { background: rgba(239, 68, 68, 0.2); color: var(--danger); }
    .badge-orange { background: rgba(245, 158, 11, 0.2); color: var(--warning); }
    
    .action-btns { display: flex; gap: 0.5rem; }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: none; padding: 0.3rem 0.8rem; border-radius: var(--radius-sm); font-weight: 600; font-size: 0.75rem; cursor: pointer; transition: 0.2s; }
    .btn-delete:hover { background: var(--danger); color: white; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class StudentsComponent implements OnInit {
  students: any[] = [];
  loading = true;
  successMsg = '';
  errorMsg = '';

  constructor(
    private adminService: AdminService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.adminService.getStudents().subscribe({
      next: (res: any) => {
        this.students = Array.isArray(res) ? res : res.students || [];
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load students';
        this.loading = false;
      }
    });
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to permanently remove this student account?')) {
      this.adminService.deleteStudent(id).subscribe({
        next: () => {
          this.successMsg = 'Student deleted successfully';
          setTimeout(() => this.successMsg = '', 3000);
          this.loadStudents();
        },
        error: (err: any) => {
          this.errorMsg = err.error?.message || 'Failed to delete student';
          setTimeout(() => this.errorMsg = '', 3000);
        }
      });
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
