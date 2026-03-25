import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-student-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ConfirmDialogComponent],
  template: `
    <!-- Top Navigation Area -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="nav-left">
          <div class="logo">PIMS</div>
        </div>
        <div class="nav-center">
          <div class="nav-links">
            <a routerLink="/student/dashboard" class="nav-link">Dashboard</a>
            <a routerLink="/student/jobs" class="nav-link active">Jobs</a>
            <a routerLink="/student/applications" class="nav-link">Applications</a>
            <a routerLink="/student/profile" class="nav-link">Profile</a>
            <a routerLink="/student/resume" class="nav-link">Resume</a>
          </div>
        </div>
        <div class="nav-right">
          <button (click)="logout()" class="btn-logout">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">Available Jobs</h1>
      </div>

      <div class="message warning" *ngIf="!hasResume">
        Upload your resume from the <a routerLink="/student/resume" class="link-primary">Resume</a> section before applying. Companies prefer applicants with resumes.
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="jobs-grid">
        <div class="job-card glass-panel" *ngFor="let job of jobs">
          <div class="job-header">
            <div>
              <h3 class="job-title">{{ job.title }}</h3>
              <p class="company-name text-muted">{{ job.companyId?.name || 'Unknown Company' }}</p>
            </div>
            <span class="badge" [ngClass]="job.type === 'Job' ? 'badge-teal' : 'badge-purple'">{{ job.type }}</span>
          </div>
          
          <div class="job-meta">
            <span>📍 {{ job.companyId?.location || '-' }}</span>
            <span>💰 {{ job.packageOrStipend || 'Not disclosed' }}</span>
            <span>⏰ Ends: {{ job.lastDate | date:'mediumDate' }}</span>
          </div>

          <p class="description">{{ job.description }}</p>
          
          <div class="job-footer mt-auto">
            <span class="skills text-xs text-muted mb-2">Skills: {{ job.skills?.join(', ') || 'N/A' }}</span>
            <div class="footer-actions">
              <a [routerLink]="['/student/jobs', job._id]" class="btn-details">View Details</a>
              <button class="btn-primary btn-sm" *ngIf="!isApplied(job._id)" (click)="applyToJob(job._id)">
                {{ applyingId === job._id ? 'Applying...' : 'Apply Now' }}
              </button>
              <span class="badge badge-teal" *ngIf="isApplied(job._id)">Applied</span>
            </div>
          </div>
        </div>
      </div>
      
      <div *ngIf="jobs.length === 0" class="empty-state text-muted text-center py-5 glass-panel">
        No jobs available matching your profile at the moment.
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Jobs...</p>
    </div>

    <app-confirm-dialog
      [open]="showResumeWarning"
      title="Apply Without Resume?"
      message="You have not uploaded a resume yet. Companies may ignore incomplete applications. Do you still want to continue?"
      confirmLabel="Apply Anyway"
      (confirm)="confirmResumeWarning()"
      (cancel)="cancelResumeWarning()">
    </app-confirm-dialog>
  `,
  styles: [`
    .nav-header { padding: 0.75rem 0; margin-bottom: 2rem; position: sticky; top: 0; z-index: 50; background: var(--bg-secondary) !important; border-bottom: 1px solid var(--border-color); box-shadow: var(--shadow-sm); }
    .nav-content { display: flex; justify-content: space-between; align-items: center; }
    .nav-left { flex: 0 0 150px; }
    .nav-center { flex: 1; display: flex; justify-content: center; }
    .nav-right { flex: 0 0 150px; display: flex; justify-content: flex-end; }
    
    .logo { font-size: 1.5rem; font-weight: 800; color: var(--accent-primary); letter-spacing: -1px; }
    .nav-links { display: flex; gap: 0.5rem; align-items: center; background: var(--bg-tertiary); padding: 0.4rem; border-radius: 12px; border: 1px solid var(--border-color); }
    .nav-link { font-weight: 500; color: var(--text-secondary); padding: 0.5rem 1rem; border-radius: 8px; transition: all 0.2s; font-size: 0.9rem; }
    .nav-link:hover { color: var(--accent-primary); background: rgba(37, 99, 235, 0.05); }
    .nav-link.active { color: white !important; background: var(--accent-primary); box-shadow: 0 4px 12px -2px rgba(37, 99, 235, 0.3); }
    
    .btn-logout { background: #e74c3c; color: white; border: none; padding: 0.5rem 1.25rem; border-radius: 8px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px -2px rgba(231, 76, 60, 0.3); }
    .btn-logout:hover { background: #c0392b; transform: translateY(-1px); box-shadow: 0 6px 15px -2px rgba(231, 76, 60, 0.4); }

    .main-content { padding-bottom: 5rem; }
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-auto { margin-top: auto; }
    .text-muted { color: var(--text-muted); }
    .text-xs { font-size: 0.75rem; }
    .link-primary { color: var(--accent-primary); text-decoration: none; font-weight: 600; }
    .link-primary:hover { text-decoration: underline; }

    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }
    .warning { background: rgba(245, 158, 11, 0.1); color: var(--warning); border: 1px solid rgba(245, 158, 11, 0.3); }

    .jobs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; }
    .job-card { 
      padding: 1.5rem; 
      display: flex; 
      flex-direction: column; 
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
      background: white; 
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      position: relative;
      overflow: hidden;
      box-shadow: 0 2px 10px rgba(0,0,0,0.04);
    }
    .job-card::before {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: linear-gradient(135deg, var(--accent-primary), white);
      opacity: 0.03;
      transition: opacity 0.3s ease;
      z-index: 0;
    }
    .job-card:hover { 
      transform: translateY(-5px); 
      border-color: var(--accent-primary);
      box-shadow: 0 15px 35px -10px rgba(0, 0, 0, 0.1);
      background: white;
    }
    .job-card:hover::before { opacity: 0.1; }
    
    .job-header, .job-meta, .description, .job-footer { position: relative; z-index: 1; }

    .job-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
    .job-title { font-size: 1.25rem; font-weight: 600; margin-bottom: 0.25rem; color: var(--text-primary); }
    .company-name { font-size: 0.9rem; color: var(--accent-primary); font-weight: 500; }
    
    .badge { padding: 0.3rem 0.7rem; border-radius: 8px; font-size: 0.7rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .badge-teal { background: rgba(16, 185, 129, 0.15); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.2); }
    .badge-purple { background: rgba(99, 102, 241, 0.15); color: var(--accent-primary); border: 1px solid rgba(99, 102, 241, 0.2); }
    
    .job-meta { display: flex; gap: 1rem; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1rem; flex-wrap: wrap; }
    .job-meta span { display: flex; align-items: center; gap: 4px; background: rgba(255,255,255,0.02); padding: 4px 8px; border-radius: 6px; }
    .description { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6; margin-bottom: 1.5rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; opacity: 0.8; }
    
    .job-footer { display: flex; flex-direction: column; gap: 1rem; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 1rem; }
    .footer-actions { display: flex; gap: 0.75rem; width: 100%; }
    .footer-actions button, .footer-actions a { flex: 1; text-align: center; justify-content: center; padding: 0.5rem 1rem; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; transition: all 0.2s; font-size: 0.85rem; text-decoration: none; }
    
    .btn-details { background: var(--accent-primary); color: white; box-shadow: 0 4px 12px -2px rgba(99, 102, 241, 0.3); }
    .btn-details:hover { background: var(--accent-hover); transform: translateY(-1px); box-shadow: 0 6px 15px -2px rgba(99, 102, 241, 0.4); }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class StudentJobsComponent implements OnInit {
  jobs: any[] = [];
  appliedJobIds: Set<string> = new Set();
  hasResume = false;
  successMsg = '';
  errorMsg = '';
  loading = true;
  applyingId: string | null = null;
  pendingJobId: string | null = null;
  showResumeWarning = false;

  constructor(
    private studentService: StudentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    // We can fetch profile and jobs sequentially or in parallel.
    this.studentService.getProfile().subscribe({
      next: (res) => {
        this.hasResume = !!res.resumeUrl;
        this.fetchJobsAndApps();
      },
      error: () => {
        this.fetchJobsAndApps(); // still try to fetch jobs
      }
    });
  }

  fetchJobsAndApps(): void {
    this.studentService.browseJobs().subscribe({
      next: (jobRes) => {
        this.jobs = jobRes;
        
        // Also fetch applications to know which jobs we applied to
        this.studentService.getMyApplications().subscribe({
          next: (appRes) => {
            this.appliedJobIds = new Set(appRes.map((a: any) => {
              return typeof a.jobId === 'object' ? a.jobId._id : a.jobId;
            }));
            this.loading = false;
          },
          error: () => this.loading = false
        });
      },
      error: (err) => {
        this.showError('Failed to load jobs');
        this.loading = false;
      }
    });
  }

  isApplied(jobId: string): boolean {
    return this.appliedJobIds.has(jobId);
  }

  applyToJob(jobId: string): void {
    if (!this.hasResume) {
      this.pendingJobId = jobId;
      this.showResumeWarning = true;
      return;
    }

    this.submitApplication(jobId);
  }

  confirmResumeWarning(): void {
    if (!this.pendingJobId) {
      return;
    }

    const jobId = this.pendingJobId;
    this.pendingJobId = null;
    this.showResumeWarning = false;
    this.submitApplication(jobId);
  }

  cancelResumeWarning(): void {
    this.pendingJobId = null;
    this.showResumeWarning = false;
  }

  submitApplication(jobId: string): void {
    this.applyingId = jobId;
    this.studentService.applyToJob(jobId).subscribe({
      next: () => {
        this.showSuccess('Application submitted successfully!');
        this.appliedJobIds.add(jobId);
        this.applyingId = null;
      },
      error: (err: any) => {
        this.showError(err.error?.message || 'Failed to apply');
        this.applyingId = null;
      }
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

  logout(): void {
    this.authService.logout();
  }
}
