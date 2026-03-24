import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService, AuthUser } from '../../services/auth.service';
import { StudentService, StudentProfile } from '../../services/student.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Top Navigation Area -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="nav-left">
          <div class="logo">PIMS</div>
        </div>
        <div class="nav-center">
          <div class="nav-links">
            <a routerLink="/student/dashboard" class="nav-link active">Dashboard</a>
            <a routerLink="/student/jobs" class="nav-link">Jobs</a>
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
      <!-- Welcome Section -->
      <div class="welcome-section glass-panel">
        <div>
          <h1 class="page-title">Welcome back, {{ user?.name || 'Student' }}!</h1>
          <p class="text-muted">Here's what's happening with your applications today.</p>
        </div>
        <div class="action-buttons">
          <button class="btn-secondary" routerLink="/student/profile">Edit Profile</button>
          <button class="btn-primary" routerLink="/student/jobs">Browse Jobs</button>
        </div>
      </div>

      <div class="message error" *ngIf="errorMessage">{{ errorMessage }}</div>

      <!-- Stats Row -->
      <div class="stats-grid">
        <div class="stat-card glass-panel border-teal">
          <div class="stat-title">Applications</div>
          <div class="stat-value text-teal">{{ applications.length }}</div>
        </div>
        <div class="stat-card glass-panel border-purple">
          <div class="stat-title">Interviews</div>
          <div class="stat-value text-purple">{{ interviewsCount }}</div>
        </div>
        <div class="stat-card glass-panel border-orange">
          <div class="stat-title">Offers</div>
          <div class="stat-value text-orange">{{ offersCount }}</div>
        </div>
        <div class="stat-card glass-panel border-blue">
          <div class="stat-title">Profile Score</div>
          <div class="stat-value text-blue">{{ profileScore }}</div>
        </div>
      </div>

      <div class="content-grid">
        <!-- Main Content Column -->
        <div class="main-column">
          <!-- Recommended Jobs -->
          <div class="glass-panel section-card">
            <div class="section-header">
              <h2 class="section-title">Recommended for you</h2>
              <a routerLink="/student/jobs" class="link-primary text-sm">View all &rarr;</a>
            </div>
            <div class="jobs-list">
              <div class="job-card glass-panel" *ngFor="let job of jobs.slice(0, 4)">
                <div class="job-header">
                  <div class="company-avatar">
                    {{ job.companyId?.name ? job.companyId.name.charAt(0).toUpperCase() : 'C' }}
                  </div>
                  <div>
                    <h3 class="job-title">{{ job.title }}</h3>
                    <p class="company-name">{{ job.companyId?.name || '-' }}</p>
                  </div>
                </div>
                <div class="job-meta">
                  <span>📍 {{ job.companyId?.location || '-' }}</span>
                  <span>⏰ Ends: {{ job.lastDate | date:'mediumDate' }}</span>
                </div>
                <button class="btn-secondary w-full select-job-btn" [routerLink]="['/student/jobs', job._id]">View Details</button>
              </div>
            </div>
            <div *ngIf="jobs.length === 0" class="empty-state text-muted text-center py-4">
              No recommended jobs right now.
            </div>
          </div>
        </div>

        <!-- Sidebar Column -->
        <div class="sidebar-column">
          <!-- Profile Completion -->
          <div class="glass-panel section-card" *ngIf="!isProfileComplete">
            <h3 class="section-title">Profile Completion</h3>
            <div class="progress-bar-container">
              <div class="progress-header">
                <span class="badge badge-teal">In Progress</span>
                <span class="text-teal font-semibold">{{ profileScore }}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" [style.width]="profileScore"></div>
              </div>
            </div>
            <p class="text-sm text-muted mb-4 mt-2">Complete your profile to increase your chances of getting hired.</p>
            <button class="btn-secondary w-full" routerLink="/student/profile">Complete Profile</button>
          </div>

          <!-- Application Timeline -->
          <div class="glass-panel section-card">
            <div class="section-header">
              <h3 class="section-title">Recent Activity</h3>
              <a routerLink="/student/applications" class="link-primary text-sm">View All</a>
            </div>
            <div class="timeline">
              <div class="timeline-item" *ngFor="let item of timeline">
                <div class="timeline-marker" [ngClass]="item.statusClass"></div>
                <div class="timeline-content">
                  <div class="timeline-header">
                    <h4>{{ item.company }}</h4>
                    <span class="timeline-date">{{ item.date | date:'shortDate' }}</span>
                  </div>
                  <p class="timeline-role">{{ item.role }}</p>
                  <p class="timeline-status text-xs mt-1" [ngClass]="'text-' + item.statusClass">{{ item.note }}</p>
                </div>
              </div>
              <div *ngIf="timeline.length === 0" class="empty-state text-muted text-sm z-index-fix">
                No recent activity.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Dashboard...</p>
    </div>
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
    .welcome-section { display: flex; justify-content: space-between; align-items: center; padding: 2rem; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
    .text-muted { color: var(--text-muted); }
    .action-buttons { display: flex; gap: 1rem; }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .stat-card { padding: 1.5rem; border-top: 4px solid transparent; }
    .stat-card.border-teal { border-top-color: var(--success); }
    .stat-card.border-purple { border-top-color: var(--accent-primary); }
    .stat-card.border-orange { border-top-color: var(--warning); }
    .stat-card.border-blue { border-top-color: #3b82f6; }
    .stat-title { font-size: 0.9rem; font-weight: 500; color: var(--text-secondary); margin-bottom: 0.5rem; }
    .stat-value { font-size: 2.5rem; font-weight: 700; }
    .text-teal { color: var(--success); }
    .text-purple { color: var(--accent-primary); }
    .text-orange { color: var(--warning); }
    .text-blue { color: #3b82f6; }

    .content-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; }
    @media (max-width: 900px) { .content-grid { grid-template-columns: 1fr; } }
    
    .section-card { padding: 1.5rem; margin-bottom: 2rem; background: white; border: 1px solid var(--border-color); border-radius: var(--radius-lg); box-shadow: 0 4px 12px rgba(0,0,0,0.03); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }
    .link-primary { color: var(--accent-primary); text-decoration: none; transition: var(--transition); }
    .link-primary:hover { color: var(--accent-hover); text-decoration: underline; }
    .text-sm { font-size: 0.875rem; }
    .w-full { width: 100%; }

    .jobs-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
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
    
    .job-header, .job-meta, .select-job-btn { position: relative; z-index: 1; }

    .company-avatar { width: 45px; height: 45px; border-radius: 12px; background: var(--accent-light); color: var(--accent-primary); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.25rem; border: 1px solid rgba(37, 99, 235, 0.1); }
    .job-title { font-size: 1.15rem; font-weight: 600; margin-bottom: 0.2rem; color: var(--text-primary); }
    .company-name { font-size: 0.9rem; color: var(--accent-primary); font-weight: 500; }
    .job-meta { display: flex; gap: 1rem; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 1.5rem; flex-wrap: wrap; align-items: center; }
    .job-meta span { display: flex; align-items: center; gap: 4px; background: var(--bg-tertiary); padding: 4px 8px; border-radius: 6px; }
    .select-job-btn { margin-top: auto; padding: 0.6rem; font-weight: 600; border-radius: 8px; transition: all 0.2s; }
    .select-job-btn:hover { background: var(--accent-primary); color: white; }

    .progress-bar-container { margin-bottom: 1rem; }
    .progress-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
    .badge { padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
    .badge-teal { background: rgba(16, 185, 129, 0.2); color: var(--success); }
    .font-semibold { font-weight: 600; }
    .mt-2 { margin-top: 0.5rem; }
    .mb-4 { margin-bottom: 1rem; }
    .progress-track { height: 8px; background: var(--bg-tertiary); border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--success); border-radius: 4px; transition: width 1s ease-out; }

    .timeline { position: relative; padding-left: 1.5rem; border-left: 2px solid var(--border-color); margin-top: 1rem; margin-left: 0.75rem; }
    .timeline-item { position: relative; margin-bottom: 1.5rem; }
    .timeline-item:last-child { margin-bottom: 0; }
    .timeline-marker { position: absolute; left: -1.9rem; top: 0.2rem; width: 14px; height: 14px; border-radius: 50%; background: white; border: 2px solid #cbd5e1; }
    .timeline-marker.blue { border-color: #3b82f6; background: rgba(59, 130, 246, 0.2); }
    .timeline-marker.red { border-color: var(--danger); background: rgba(239, 68, 68, 0.2); }
    .timeline-marker.yellow { border-color: var(--warning); background: rgba(245, 158, 11, 0.2); }
    .timeline-content { background: rgba(255,255,255,0.03); padding: 0.75rem 1rem; border-radius: var(--radius-md); }
    .timeline-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem; }
    .timeline-header h4 { font-size: 0.95rem; font-weight: 600; }
    .timeline-date { font-size: 0.75rem; color: var(--text-muted); }
    .timeline-role { font-size: 0.85rem; color: var(--text-secondary); }
    .timeline-status { font-weight: 500; text-transform: capitalize; }
    .text-blue { color: #3b82f6; }
    .text-red { color: var(--danger); }
    .text-yellow { color: var(--warning); }
    .text-xs { font-size: 0.75rem; }
    .mt-1 { margin-top: 0.25rem; }
    .z-index-fix { position: relative; left: -1rem; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class StudentDashboardComponent implements OnInit {
  user: AuthUser | null = null;
  jobs: any[] = [];
  applications: any[] = [];
  profile: StudentProfile | null = null;
  errorMessage = '';
  loading = true;

  constructor(private studentService: StudentService, private authService: AuthService) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    forkJoin({
      jobs: this.studentService.browseJobs(),
      applications: this.studentService.getMyApplications(),
      profile: this.studentService.getProfile()
    }).subscribe({
      next: (res) => {
        this.jobs = res.jobs || [];
        this.applications = res.applications || [];
        this.profile = res.profile || null;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to load dashboard data';
        this.loading = false;
      }
    });
  }

  get interviewsCount(): number {
    return this.applications.filter(a => a.status === 'Interview Scheduled').length;
  }

  get offersCount(): number {
    return this.applications.filter(a => a.status === 'Accepted' || a.status === 'Selected').length;
  }

  get profileScore(): string {
    if (!this.profile) return '0%';
    let filledFields = 0;
    const totalFields = 9; // fullName, email, enrollmentNumber, phone, department, yearOrSemester, cgpa, backlogs, skills
    
    if (this.profile.fullName) filledFields++;
    if (this.profile.email) filledFields++;
    if (this.profile.enrollmentNumber) filledFields++;
    if (this.profile.phone) filledFields++;
    if (this.profile.department) filledFields++;
    if (this.profile.yearOrSemester) filledFields++;
    if (this.profile.cgpa !== undefined && this.profile.cgpa !== null) filledFields++;
    if (this.profile.backlogs !== undefined && this.profile.backlogs !== null) filledFields++;
    if (this.profile.skills && (Array.isArray(this.profile.skills) ? this.profile.skills.length > 0 : this.profile.skills.length > 0)) filledFields++;

    const basicScore = Math.floor((filledFields / totalFields) * 90);
    const resumeBonus = this.profile.resumeUrl ? 10 : 0;
    
    return `${basicScore + resumeBonus}%`;
  }

  get isProfileComplete(): boolean {
    return this.profileScore === '100%';
  }

  get timeline(): any[] {
    return this.applications.slice(0, 5).map(app => {
      const job = app.jobId;
      const company = job?.companyId?.name || '-';
      const statusClass = app.status === 'Interview Scheduled' ? 'blue' 
                        : app.status === 'Rejected' ? 'red' : 'yellow';
      return {
        id: app._id,
        company,
        role: job?.title || '-',
        date: app.appliedAt || app.createdAt,
        note: app.status === 'Selected' ? 'Accepted' : app.status,
        statusClass
      };
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
