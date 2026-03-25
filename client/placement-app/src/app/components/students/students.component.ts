import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';
import { AdminNavbarComponent } from '../shared/admin-navbar.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, AdminNavbarComponent, ConfirmDialogComponent],
  template: `
    <app-admin-navbar></app-admin-navbar>

    <div class="container main-content" *ngIf="!loading">
      <div class="hero-card glass-panel">
        <div>
          <h1 class="page-title">Manage Students</h1>
          <p class="page-subtitle">Review student profiles, resumes, and placement readiness from one clean workspace.</p>
        </div>
        <div class="hero-stat">
          <span>Total Students</span>
          <strong>{{ students.length }}</strong>
        </div>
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
                <td class="font-mono text-xs text-muted">{{ s.email || 'N/A' }}</td>
                <td class="font-semibold">{{ s.name }}</td>
                <td>{{ s.department || '-' }}</td>
                <td>{{ s.year || '-' }}</td>
                <td>
                  <span class="badge" [ngClass]="getCgpaBadge(s.cgpa)">{{ s.cgpa ?? 'N/A' }}</span>
                </td>
                <td>
                  <div class="resume-actions" *ngIf="getResumeUrl(s); else noResume">
                    <a [href]="getResumeUrl(s)" target="_blank" rel="noopener" class="btn-resume btn-view">
                      <span>👁️</span> View
                    </a>
                    <a [href]="getResumeUrl(s)" download="student-resume.pdf" class="btn-resume btn-download">
                      <span>💾</span> Download
                    </a>
                  </div>
                  <ng-template #noResume>
                    <span class="text-muted text-sm italic">Not provided</span>
                  </ng-template>
                </td>
                <td>
                  <button class="btn-sm btn-delete" (click)="openDeleteModal(s)">Delete</button>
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

    <app-confirm-dialog
      [open]="!!studentToDelete"
      title="Delete Student Account?"
      message="This will remove the student account, linked profile, resume file, and all of that student's applications."
      confirmLabel="Delete Student"
      [danger]="true"
      (confirm)="confirmDelete()"
      (cancel)="studentToDelete = null">
    </app-confirm-dialog>
  `,
  styles: [`
    .main-content { padding-bottom: 5rem; }
    .hero-card { display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 2rem; margin-bottom: 2rem; flex-wrap: wrap; }
    .hero-stat { min-width: 180px; padding: 1rem 1.2rem; border-radius: 16px; border: 1px solid var(--border-color); background: var(--bg-tertiary); text-align: right; }
    .hero-stat span { display: block; font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.08em; }
    .hero-stat strong { font-size: 2rem; color: var(--text-primary); }
    .page-subtitle { margin: 0; color: var(--text-muted); }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .font-mono { font-family: monospace; }
    .italic { font-style: italic; }
    .section-card { padding: 1.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
    .section-header { margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 700; color: var(--text-primary); }
    .message { padding: 0.85rem 1rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.95rem; }
    .success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
    .table-container { overflow-x: auto; }
    .table { width: 100%; border-collapse: separate; border-spacing: 0; }
    .table th { text-align: left; padding: 1rem 1.25rem; border-bottom: 2px solid var(--border-color); color: var(--text-secondary); font-weight: 600; font-size: 0.875rem; background: var(--bg-tertiary); }
    .table td { padding: 1.1rem 1.25rem; border-bottom: 1px solid var(--border-color); color: var(--text-primary); font-size: 0.9rem; vertical-align: middle; }
    .table tbody tr:hover td { background: var(--bg-primary); }
    .font-semibold { font-weight: 600; }
    .badge { padding: 0.3rem 0.65rem; border-radius: 999px; font-size: 0.75rem; font-weight: 700; }
    .badge-teal { background: #ecfdf5; color: #059669; border: 1px solid #10b98140; }
    .badge-orange { background: #fffbeb; color: #d97706; border: 1px solid #f59e0b40; }
    .badge-danger { background: #fef2f2; color: #dc2626; border: 1px solid #ef444440; }
    
    .resume-actions { display: flex; gap: 0.65rem; }
    .btn-resume {
      display: inline-flex; align-items: center; gap: 0.4rem;
      padding: 0.45rem 0.9rem; border-radius: 10px;
      font-size: 0.8rem; font-weight: 600; text-decoration: none;
      transition: all 0.2s ease; cursor: pointer;
      border: 1px solid var(--border-color);
    }
    .btn-view { background: #f8fafc; color: #475569; }
    .btn-view:hover { background: #f1f5f9; border-color: var(--accent-primary); color: var(--accent-primary); transform: translateY(-1px); }
    .btn-download { background: #f0fdf4; color: #166534; border-color: #bbf7d0; }
    .btn-download:hover { background: #dcfce7; border-color: #10b981; transform: translateY(-1px); }

    .btn-sm { padding: 0.45rem 0.85rem; font-size: 0.8rem; border-radius: 10px; font-weight: 600; border: 1px solid transparent; cursor: pointer; }
    .btn-delete { background: rgba(239, 68, 68, 0.1); color: var(--danger); }
    .btn-delete:hover { background: var(--danger); color: white; }
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class StudentsComponent implements OnInit {
  students: any[] = [];
  loading = true;
  successMsg = '';
  errorMsg = '';
  studentToDelete: any = null;

  constructor(private adminService: AdminService) {}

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

  getResumeUrl(student: any): string {
    return student.resumeUrl ? `http://localhost:5000${student.resumeUrl}` : '';
  }

  getCgpaBadge(cgpa: number): string {
    if (cgpa >= 7.5) return 'badge-teal';
    if (cgpa >= 6.0) return 'badge-orange';
    return 'badge-danger';
  }

  openDeleteModal(student: any): void {
    this.studentToDelete = student;
  }

  confirmDelete(): void {
    if (!this.studentToDelete?._id) {
      return;
    }

    this.adminService.deleteStudent(this.studentToDelete._id).subscribe({
      next: () => {
        this.studentToDelete = null;
        this.successMsg = 'Student deleted successfully';
        setTimeout(() => this.successMsg = '', 3000);
        this.loadStudents();
      },
      error: (err: any) => {
        this.errorMsg = err.error?.message || 'Failed to delete student';
        this.studentToDelete = null;
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }
}
