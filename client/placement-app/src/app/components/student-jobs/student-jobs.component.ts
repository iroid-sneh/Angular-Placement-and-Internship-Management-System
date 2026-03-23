import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Student</div>
        <div class="nav-links">
          <a routerLink="/student/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/student/jobs" class="nav-link active">Jobs</a>
          <a routerLink="/student/applications" class="nav-link">Applications</a>
          <a routerLink="/student/profile" class="nav-link">Profile</a>
          <a routerLink="/student/resume" class="nav-link">Resume</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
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
            <span class="skills text-xs text-muted">Skills: {{ job.skills?.join(', ') || 'N/A' }}</span>
            <button class="btn-primary btn-sm" *ngIf="!isApplied(job._id)" (click)="applyToJob(job._id)">
              {{ applyingId === job._id ? 'Applying...' : 'Apply Now' }}
            </button>
            <span class="badge badge-teal" *ngIf="isApplied(job._id)">Applied</span>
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
    .job-card { padding: 1.5rem; display: flex; flex-direction: column; transition: transform 0.2s, background 0.2s; }
    .job-card:hover { transform: translateY(-3px); background: rgba(20, 20, 31, 0.8); }
    .job-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
    .job-title { font-size: 1.25rem; font-weight: 600; margin-bottom: 0.25rem; color: var(--text-primary); }
    .company-name { font-size: 0.9rem; }
    
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .badge-teal { background: rgba(16, 185, 129, 0.2); color: var(--success); }
    .badge-purple { background: rgba(99, 102, 241, 0.2); color: var(--accent-primary); }
    
    .job-meta { display: flex; gap: 1rem; font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem; flex-wrap: wrap; }
    .description { color: var(--text-secondary); font-size: 0.95rem; line-height: 1.5; margin-bottom: 1.5rem; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    
    .job-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 1rem; }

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
      if (!confirm('You have not uploaded a resume. Companies may not consider applications without a resume. Continue anyway?')) {
        return;
      }
    }
    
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
