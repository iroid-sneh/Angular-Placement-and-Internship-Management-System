import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-job-details',
  standalone: true,
  imports: [CommonModule, RouterLink, ConfirmDialogComponent],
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

    <div class="container main-content" *ngIf="!loading && job">
      <div class="mb-4">
        <button (click)="goBack()" class="btn-back">
          <span class="icon">&larr;</span> Back to Jobs
        </button>
      </div>

      <div class="flex-between align-center mb-4">
        <h1 class="page-title">{{ job.title }}</h1>
        <span class="badge" [ngClass]="job.type === 'Job' ? 'badge-teal' : 'badge-purple'">
          {{ job.type }}
        </span>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <!-- Job Details Card -->
      <div class="glass-panel section-card job-header-card">
        <div class="job-meta">
          <div class="meta-item">
            <span class="meta-icon">🏢</span>
            <div>
              <div class="meta-label">Company</div>
              <div class="meta-value">{{ getCompanyName(job.companyId) }}</div>
            </div>
          </div>
          <div class="meta-item">
            <span class="meta-icon">💰</span>
            <div>
              <div class="meta-label">Package/Stipend</div>
              <div class="meta-value font-semibold">{{ job.packageOrStipend }}</div>
            </div>
          </div>
          <div class="meta-item">
            <span class="meta-icon">📅</span>
            <div>
              <div class="meta-label">Apply Before</div>
              <div class="meta-value text-danger font-semibold">{{ job.lastDate | date:'mediumDate' }}</div>
            </div>
          </div>
        </div>

        <div class="apply-action mt-5">
          <button class="btn-primary w-full btn-lg" (click)="applyForJob()" [disabled]="applying || alreadyApplied">
            {{ alreadyApplied ? 'Application Submitted' : (applying ? 'Submitting...' : 'Apply Now') }}
          </button>
        </div>
      </div>

      <!-- Details Sections -->
      <div class="glass-panel section-card">
        <h3 class="section-title">Job Description</h3>
        <p class="description-text">{{ job.description }}</p>

        <h3 class="section-title mt-5">Required Skills</h3>
        <div class="skills-container">
          <span class="skill-tag" *ngFor="let s of job.skills">{{ s }}</span>
          <span class="text-muted text-sm" *ngIf="!job.skills || job.skills.length === 0">No specific skills listed.</span>
        </div>

        <h3 class="section-title mt-5">Eligibility Criteria</h3>
        <div class="requirement-list">
           <div class="req-item" *ngIf="job.eligibility">
             <span class="req-label">Requirements:</span> {{ job.eligibility }}
           </div>
           <div class="req-item" *ngIf="!job.eligibility">
             <span class="text-muted text-sm">Open to all eligible students.</span>
           </div>
        </div>
      </div>
    </div>
    
    <div class="container main-content text-center py-5" *ngIf="!loading && !job">
      <div class="glass-panel section-card">
        <p class="text-lg text-muted">Job not found or has been removed.</p>
        <button class="btn-secondary mt-4" (click)="goBack()">Go Back</button>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Job Details...</p>
    </div>

    <app-confirm-dialog
      [open]="showApplyConfirm"
      title="Submit Application?"
      message="Make sure your profile and resume are up to date before sending this application."
      confirmLabel="Submit Application"
      (confirm)="confirmApply()"
      (cancel)="showApplyConfirm = false">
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

    .btn-back { background: white; color: var(--text-secondary); border: 1px solid var(--border-color); padding: 0.5rem 1rem; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; gap: 0.5rem; }
    .btn-back:hover { background: var(--bg-tertiary); color: var(--accent-primary); border-color: var(--accent-primary); }
    .btn-lg { padding: 0.85rem 2rem; font-size: 1.1rem; }
    .w-full { width: 100%; }

    .main-content { padding-bottom: 5rem; max-width: 850px; margin: 0 auto; }
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-4 { margin-top: 1.5rem; }
    .mt-5 { margin-top: 2.5rem; }
    .text-sm { font-size: 0.875rem; }
    .text-lg { font-size: 1.125rem; }
    .text-muted { color: var(--text-muted); }
    .text-danger { color: #ef4444; }
    .font-semibold { font-weight: 600; }

    .page-title { font-size: 2.25rem; font-weight: 800; color: var(--text-primary); margin: 0; }
    
    .badge { padding: 0.5rem 1.25rem; border-radius: 12px; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    .badge-teal { background: #ecfdf5; color: #059669; border: 1px solid #10b98140; }
    .badge-purple { background: #f5f3ff; color: #7c3aed; border: 1px solid #a78bfa40; }

    .section-card { padding: 2.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.02); }
    .job-header-card { background: white; border-top: 4px solid var(--accent-primary); }
    
    .job-meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 2rem; }
    .meta-item { display: flex; align-items: center; gap: 1.25rem; }
    .meta-icon { font-size: 1.75rem; background: var(--bg-tertiary); width: 55px; height: 55px; border-radius: 14px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--border-color); }
    .meta-label { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 0.25rem; }
    .meta-value { font-size: 1.1rem; font-weight: 700; color: var(--text-primary); }

    .section-title { font-size: 1.4rem; font-weight: 700; color: var(--text-primary); margin-bottom: 1.25rem; position: relative; padding-bottom: 0.75rem; }
    .section-title::after { content: ''; position: absolute; left: 0; bottom: 0; width: 40px; height: 3px; background: var(--accent-primary); border-radius: 2px; }
    .description-text { line-height: 1.8; color: var(--text-secondary); white-space: pre-line; font-size: 1.05rem; }

    .skills-container { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .skill-tag { background: var(--accent-light); color: var(--accent-primary); padding: 0.5rem 1.25rem; border-radius: 10px; font-size: 0.9rem; font-weight: 600; border: 1px solid rgba(37, 99, 235, 0.1); }

    .requirement-list { display: flex; flex-direction: column; gap: 1rem; }
    .req-item { background: var(--bg-tertiary); padding: 1.25rem; border-radius: 12px; border-left: 4px solid var(--accent-primary); font-size: 1rem; color: var(--text-secondary); }
    .req-label { font-weight: 700; color: var(--text-primary); margin-right: 0.5rem; }

    .message { padding: 1.25rem; border-radius: 14px; margin-bottom: 2rem; font-size: 1rem; text-align: center; font-weight: 600; }
    .success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }

    button:disabled { opacity: 0.6; cursor: not-allowed; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 44px; height: 44px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1.5rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class JobDetailsComponent implements OnInit {
  jobId = '';
  job: any = null;
  loading = true;
  applying = false;
  alreadyApplied = false;
  successMsg = '';
  errorMsg = '';
  showApplyConfirm = false;

  constructor(
    private route: ActivatedRoute,
    private studentService: StudentService,
    private authService: AuthService,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.jobId = this.route.snapshot.paramMap.get('id') || '';
    if (this.jobId) {
      this.loadJobDetails();
    } else {
      this.loading = false;
      this.errorMsg = 'Invalid job ID provided.';
    }
  }

  getCompanyName(companyId: any): string {
    return typeof companyId === 'object' && companyId ? companyId.name : 'View Company Details';
  }

  loadJobDetails(): void {
    // Local fallback: fetch all and find the specific one
    this.studentService.browseJobs().subscribe({
      next: (res: any) => {
        const jobs = Array.isArray(res) ? res : res.jobs || [];
        this.job = jobs.find((j: any) => j._id === this.jobId);
        if (this.job) {
          this.checkIfApplied();
        } else {
          this.loading = false;
        }
      },
      error: () => {
        this.errorMsg = 'Failed to fetch job details.';
        this.loading = false;
      }
    });
  }

  checkIfApplied(): void {
    this.studentService.getMyApplications().subscribe({
      next: (res: any) => {
        const apps = Array.isArray(res) ? res : res.applications || [];
        this.alreadyApplied = apps.some((app: any) => app.jobId?._id === this.jobId || app.jobId === this.jobId || app.job?._id === this.jobId || app.job === this.jobId);
        this.loading = false;
      },
      error: () => {
        this.loading = false; // Graceful fallback
      }
    });
  }

  applyForJob(): void {
    this.showApplyConfirm = true;
  }

  confirmApply(): void {
    this.showApplyConfirm = false;
    this.applying = true;
    this.studentService.applyToJob(this.jobId).subscribe({
      next: () => {
        this.successMsg = 'Application submitted successfully!';
        this.applying = false;
        this.alreadyApplied = true;
      },
      error: (err: any) => {
        this.errorMsg = err.error?.message || 'Failed to apply. Check your eligibility or if you already applied.';
        this.applying = false;
        setTimeout(() => this.errorMsg = '', 4000);
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  logout(): void {
    this.authService.logout();
  }
}
