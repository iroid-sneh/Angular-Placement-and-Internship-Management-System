import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApplicationService, Application } from '../../services/application.service';
import { StudentService, Student } from '../../services/student.service';
import { JobService, Job } from '../../services/job.service';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h2>Applications</h2>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="form-section">
        <h3>Create Application</h3>
        <form (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-group">
              <label>Student *</label>
              <select [(ngModel)]="application.studentId" name="studentId" required>
                <option value="">Select Student</option>
                <option *ngFor="let s of students" [value]="s._id">{{ s.name }} ({{ s.department }})</option>
              </select>
            </div>
            <div class="form-group">
              <label>Job *</label>
              <select [(ngModel)]="application.jobId" name="jobId" required>
                <option value="">Select Job</option>
                <option *ngFor="let j of jobs" [value]="j._id">{{ j.title }} - {{ getCompanyName(j.companyId) }}</option>
              </select>
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">Submit Application</button>
          </div>
        </form>
      </div>

      <div class="table-section">
        <h3>Application List</h3>
        <table *ngIf="applications.length > 0">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Department</th>
              <th>CGPA</th>
              <th>Job Title</th>
              <th>Company</th>
              <th>Resume</th>
              <th>Status</th>
              <th>Actions</th>
              <th>Applied Date</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let a of applications">
              <td>{{ a.studentId?.name || 'N/A' }}</td>
              <td>{{ a.studentId?.department || 'N/A' }}</td>
              <td>{{ a.studentId?.cgpa || 'N/A' }}</td>
              <td>{{ a.jobId?.title || 'N/A' }}</td>
              <td>{{ a.jobId?.companyId?.name || 'N/A' }}</td>
              <td>
                <a *ngIf="a.studentId?.resume"
                   [href]="'http://localhost:5000/uploads/resumes/' + a.studentId.resume"
                   target="_blank" class="btn-resume">
                  View Resume
                </a>
                <span *ngIf="!a.studentId?.resume" class="no-resume">Not uploaded</span>
              </td>
              <td>
                <span class="status-badge"
                  [class.status-pending]="a.status === 'pending'"
                  [class.status-approved]="a.status === 'approved'"
                  [class.status-rejected]="a.status === 'rejected'">
                  {{ a.status || 'pending' }}
                </span>
              </td>
              <td>
                <div class="action-btns">
                  <button class="btn btn-sm btn-approve"
                    *ngIf="a.status !== 'approved'"
                    (click)="updateStatus(a._id!, 'approved')">
                    Approve
                  </button>
                  <button class="btn btn-sm btn-reject"
                    *ngIf="a.status !== 'rejected'"
                    (click)="updateStatus(a._id!, 'rejected')">
                    Reject
                  </button>
                </div>
              </td>
              <td>{{ a.appliedDate | date:'mediumDate' }}</td>
            </tr>
          </tbody>
        </table>
        <p *ngIf="applications.length === 0">No applications found.</p>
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
    .form-group select { padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
    .form-actions { margin-top: 15px; display: flex; gap: 10px; }
    .btn { padding: 8px 20px; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; }
    .btn-primary { background: #3498db; color: #fff; }
    .btn-primary:hover { background: #2980b9; }
    .table-section { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f9fa; font-weight: bold; color: #555; }
    tr:hover { background: #f5f5f5; }
    .btn-resume {
      background: #3498db; color: #fff; padding: 4px 12px; border-radius: 4px;
      text-decoration: none; font-size: 12px; font-weight: 600;
    }
    .btn-resume:hover { background: #2980b9; }
    .no-resume { color: #95a5a6; font-size: 12px; font-style: italic; }
    .status-badge {
      padding: 3px 10px; border-radius: 12px; font-size: 12px;
      text-transform: capitalize; font-weight: 600;
    }
    .status-pending { background: #fff3cd; color: #856404; }
    .status-approved { background: #d4edda; color: #155724; }
    .status-rejected { background: #f8d7da; color: #721c24; }
    .action-btns { display: flex; gap: 6px; }
    .btn-sm { padding: 4px 12px; font-size: 12px; }
    .btn-approve { background: #27ae60; color: #fff; }
    .btn-approve:hover { background: #219a52; }
    .btn-reject { background: #e74c3c; color: #fff; }
    .btn-reject:hover { background: #c0392b; }
  `]
})
export class ApplicationsComponent implements OnInit {
  applications: Application[] = [];
  students: Student[] = [];
  jobs: Job[] = [];
  application = { studentId: '', jobId: '' };
  successMsg = '';
  errorMsg = '';

  constructor(
    private applicationService: ApplicationService,
    private studentService: StudentService,
    private jobService: JobService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.applicationService.getAll().subscribe({
      next: (data) => this.applications = data,
      error: () => this.showError('Failed to load applications')
    });
    this.studentService.getAll().subscribe({
      next: (data) => this.students = data,
      error: () => this.showError('Failed to load students')
    });
    this.jobService.getAll().subscribe({
      next: (data) => this.jobs = data,
      error: () => this.showError('Failed to load jobs')
    });
  }

  getCompanyName(companyId: any): string {
    if (typeof companyId === 'object' && companyId?.name) return companyId.name;
    return 'Unknown';
  }

  onSubmit(): void {
    if (!this.application.studentId || !this.application.jobId) {
      this.showError('Please select both student and job');
      return;
    }
    this.applicationService.create(this.application).subscribe({
      next: () => {
        this.showSuccess('Application submitted successfully');
        this.application = { studentId: '', jobId: '' };
        this.loadAll();
      },
      error: (err) => this.showError(err.error?.message || 'Failed to submit application')
    });
  }

  updateStatus(id: string, status: string): void {
    this.applicationService.updateStatus(id, status).subscribe({
      next: () => {
        this.showSuccess(`Application ${status} successfully`);
        this.loadAll();
      },
      error: (err) => this.showError(err.error?.message || `Failed to update status`)
    });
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
