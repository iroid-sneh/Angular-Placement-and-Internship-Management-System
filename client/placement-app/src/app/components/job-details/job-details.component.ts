import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-job-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Student Portal</div>
        <div class="nav-links">
          <a routerLink="/student/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/student/jobs" class="nav-link active">Browse Jobs</a>
          <a routerLink="/student/applications" class="nav-link">My Applications</a>
          <a routerLink="/student/profile" class="nav-link">Profile</a>
          <a routerLink="/student/resume" class="nav-link">Resume</a>
          <button (click)="goBack()" class="btn-secondary btn-sm">Back</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading && job">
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
              <div class="meta-label">Apply By</div>
              <div class="meta-value text-danger font-semibold">{{ job.lastDateToApply | date:'mediumDate' }}</div>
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
          <span class="skill-tag" *ngFor="let s of job.skillsRequired">{{ s }}</span>
          <span class="text-muted text-sm" *ngIf="!job.skillsRequired || job.skillsRequired.length === 0">No specific skills listed.</span>
        </div>

        <h3 class="section-title mt-5">Eligibility Criteria</h3>
        <div class="requirement-list">
           <div class="req-item" *ngIf="job.eligibility?.minCgpa"><span class="req-label">Min CGPA:</span> {{ job.eligibility.minCgpa }}</div>
           <div class="req-item" *ngIf="job.eligibility?.departments?.length > 0"><span class="req-label">Eligible Departments:</span> {{ job.eligibility.departments.join(', ') }}</div>
           <div class="req-item" *ngIf="!job.eligibility?.minCgpa && (!job.eligibility?.departments || job.eligibility.departments.length === 0)"><span class="text-muted text-sm">Open to all eligible students.</span></div>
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
  `,
  styles: [`
    .nav-header { padding: 1rem 0; margin-bottom: 2rem; position: sticky; top: 0; z-index: 50; }
    .nav-content { display: flex; justify-content: space-between; align-items: center; }
    .logo { font-size: 1.5rem; font-weight: 700; color: var(--accent-primary); letter-spacing: -0.5px; }
    .nav-links { display: flex; gap: 1.5rem; align-items: center; }
    .nav-link { font-weight: 500; color: var(--text-secondary); }
    .nav-link:hover, .nav-link.active { color: var(--text-primary); }
    .btn-sm { padding: 0.4rem 1rem; font-size: 0.875rem; border-radius: var(--radius-sm); border: none; font-weight: 600; cursor: pointer; transition: var(--transition); }
    .btn-lg { padding: 0.75rem 2rem; font-size: 1.1rem; }
    .w-full { width: 100%; }

    .main-content { padding-bottom: 5rem; max-width: 800px; margin: 0 auto; }
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-4 { margin-top: 1.5rem; }
    .mt-5 { margin-top: 2rem; }
    .text-sm { font-size: 0.875rem; }
    .text-lg { font-size: 1.125rem; }
    .text-muted { color: var(--text-muted); }
    .text-danger { color: #ef4444; }
    .font-semibold { font-weight: 600; }

    .page-title { font-size: 2rem; color: var(--text-primary); margin: 0; }
    
    .badge { padding: 0.4rem 1rem; border-radius: 99px; font-size: 0.875rem; font-weight: 600; text-transform: uppercase; }
    .badge-teal { background: rgba(16, 185, 129, 0.2); color: var(--success); }
    .badge-purple { background: rgba(99, 102, 241, 0.2); color: var(--accent-primary); }

    .section-card { padding: 2rem; margin-bottom: 2rem; }
    .job-header-card { background: linear-gradient(145deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.01) 100%); border-top: 1px solid rgba(255,255,255,0.1); }
    
    .job-meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; }
    .meta-item { display: flex; align-items: center; gap: 1rem; }
    .meta-icon { font-size: 2rem; background: rgba(255,255,255,0.05); width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
    .meta-label { font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.25rem; }
    .meta-value { font-size: 1rem; color: var(--text-primary); }

    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .description-text { line-height: 1.7; color: #d1d5db; white-space: pre-line; }

    .skills-container { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .skill-tag { background: rgba(59, 130, 246, 0.15); color: #60a5fa; padding: 0.4rem 1rem; border-radius: 99px; font-size: 0.875rem; font-weight: 500; border: 1px solid rgba(59, 130, 246, 0.3); }

    .requirement-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .req-item { background: rgba(255,255,255,0.02); padding: 0.75rem 1rem; border-radius: var(--radius-sm); border-left: 3px solid var(--accent-primary); }
    .req-label { font-weight: 600; color: var(--text-secondary); margin-right: 0.5rem; }

    .message { padding: 15px 20px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 1rem; text-align: center; font-weight: 500; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    button:disabled { opacity: 0.6; cursor: not-allowed; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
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

  constructor(
    private route: ActivatedRoute,
    private studentService: StudentService,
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
        this.alreadyApplied = apps.some((app: any) => app.job?._id === this.jobId || app.job === this.jobId);
        this.loading = false;
      },
      error: () => {
        this.loading = false; // Graceful fallback
      }
    });
  }

  applyForJob(): void {
    if (confirm('Are you sure you want to apply for this position? Make sure your profile and resume are up to date!')) {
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
  }

  goBack(): void {
    this.location.back();
  }
}
