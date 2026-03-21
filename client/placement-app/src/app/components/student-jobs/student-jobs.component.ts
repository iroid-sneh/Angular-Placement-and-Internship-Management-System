import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { JobService, Job } from '../../services/job.service';
import { ApplicationService } from '../../services/application.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-jobs',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <h2>Available Jobs</h2>
      <div class="resume-warning" *ngIf="!hasResume">
        Upload your resume from the <a routerLink="/student">Dashboard</a> before applying. Companies prefer applicants with resumes.
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="jobs-grid">
        <div class="job-card" *ngFor="let job of jobs">
          <div class="job-header">
            <h3>{{ job.title }}</h3>
            <span class="badge" [class.badge-job]="job.type === 'Job'" [class.badge-intern]="job.type === 'Internship'">{{ job.type }}</span>
          </div>
          <p class="company-name">{{ getCompanyName(job.companyId) }}</p>
          <p class="description">{{ job.description }}</p>
          <div class="job-footer">
            <span class="package">{{ job.packageOrStipend }}</span>
            <button class="btn btn-apply" *ngIf="!isApplied(job._id!)" (click)="applyToJob(job._id!)">Apply Now</button>
            <span class="applied-badge" *ngIf="isApplied(job._id!)">Applied</span>
          </div>
        </div>
      </div>
      <p *ngIf="jobs.length === 0" class="empty">No jobs available at the moment.</p>
    </div>
  `,
  styles: [`
    .container { padding: 30px; }
    h2 { color: #2c3e50; margin-bottom: 20px; }
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 15px; }
    .success { background: #d4edda; color: #155724; }
    .error { background: #f8d7da; color: #721c24; }
    .jobs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px; }
    .job-card {
      background: #fff; border-radius: 12px; padding: 20px;
      border: 1px solid #eee; transition: box-shadow 0.2s;
    }
    .job-card:hover { box-shadow: 0 4px 15px rgba(0,0,0,0.08); }
    .job-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .job-header h3 { margin: 0; color: #2c3e50; font-size: 18px; }
    .badge { padding: 3px 10px; border-radius: 12px; font-size: 12px; color: #fff; }
    .badge-job { background: #27ae60; }
    .badge-intern { background: #8e44ad; }
    .company-name { color: #3498db; font-weight: 600; margin: 0 0 8px; }
    .description { color: #7f8c8d; font-size: 14px; margin: 0 0 15px; line-height: 1.5; }
    .job-footer { display: flex; justify-content: space-between; align-items: center; }
    .package { font-weight: bold; color: #2c3e50; }
    .btn-apply {
      padding: 8px 20px; background: #3498db; color: #fff;
      border: none; border-radius: 6px; cursor: pointer; font-weight: 600;
    }
    .btn-apply:hover { background: #2980b9; }
    .applied-badge {
      padding: 6px 16px; background: #d4edda; color: #155724;
      border-radius: 6px; font-weight: 600; font-size: 13px;
    }
    .empty { color: #7f8c8d; text-align: center; padding: 40px; }
    .resume-warning {
      background: #fff3cd; color: #856404; padding: 12px 15px; border-radius: 6px;
      margin-bottom: 20px; font-size: 14px;
    }
    .resume-warning a { color: #3498db; font-weight: 600; text-decoration: none; }
  `]
})
export class StudentJobsComponent implements OnInit {
  jobs: Job[] = [];
  appliedJobIds: Set<string> = new Set();
  hasResume = false;
  successMsg = '';
  errorMsg = '';

  constructor(
    private jobService: JobService,
    private applicationService: ApplicationService,
    private authService: AuthService,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.jobService.getAll().subscribe({
      next: (data) => this.jobs = data,
      error: () => this.showError('Failed to load jobs')
    });
    const user = this.authService.getUser();
    if (user?.profileId) {
      this.http.get<any>(`http://localhost:5000/api/students/${user.profileId}`).subscribe({
        next: (student) => this.hasResume = !!student.resume,
        error: () => {}
      });
      this.loadAppliedJobs(user.profileId);
    }
  }

  loadAppliedJobs(studentId: string): void {
    this.applicationService.getAll().subscribe({
      next: (apps) => {
        this.appliedJobIds = new Set(
          apps
            .filter(a => {
              const sId = typeof a.studentId === 'object' ? a.studentId._id : a.studentId;
              return sId === studentId;
            })
            .map(a => {
              return typeof a.jobId === 'object' ? a.jobId._id : a.jobId;
            })
        );
      },
      error: () => {}
    });
  }

  isApplied(jobId: string): boolean {
    return this.appliedJobIds.has(jobId);
  }

  getCompanyName(companyId: any): string {
    if (typeof companyId === 'object' && companyId?.name) return companyId.name;
    return 'Unknown';
  }

  applyToJob(jobId: string): void {
    const user = this.authService.getUser();
    if (!user?.profileId) {
      this.showError('Profile not found');
      return;
    }
    if (!this.hasResume) {
      if (!confirm('You have not uploaded a resume. Companies may not consider applications without a resume. Continue anyway?')) {
        return;
      }
    }
    this.applicationService.create({ studentId: user.profileId, jobId }).subscribe({
      next: () => {
        this.showSuccess('Application submitted successfully!');
        this.appliedJobIds.add(jobId);
      },
      error: (err) => this.showError(err.error?.message || 'Failed to apply')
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
