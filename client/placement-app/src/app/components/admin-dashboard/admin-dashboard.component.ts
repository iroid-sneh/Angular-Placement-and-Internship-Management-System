import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthUser } from '../../services/auth.service';
import { AdminService } from '../../services/admin.service';
import { AdminNavbarComponent } from '../shared/admin-navbar.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AdminNavbarComponent],
  template: `
    <app-admin-navbar></app-admin-navbar>

    <div class="container main-content" *ngIf="!loading">
      <!-- Welcome Section -->
      <div class="welcome-section glass-panel">
        <div>
          <h1 class="page-title">Admin Dashboard</h1>
          <p class="subtitle">Overview of platform activity and metrics</p>
        </div>
        <div class="action-buttons">
          <button class="btn-primary" routerLink="/admin/reports">📊 View Reports</button>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-grid">
        <div class="stat-card border-blue" routerLink="/admin/students">
          <div class="stat-icon-wrap blue-icon">👤</div>
          <div class="stat-body">
            <div class="stat-title">Total Students</div>
            <div class="stat-value text-blue">{{ data?.totalStudents || 0 }}</div>
          </div>
        </div>
        <div class="stat-card border-purple" routerLink="/admin/companies">
          <div class="stat-icon-wrap purple-icon">🏢</div>
          <div class="stat-body">
            <div class="stat-title">Companies</div>
            <div class="stat-value text-purple">{{ data?.totalCompanies || 0 }}</div>
          </div>
        </div>
        <div class="stat-card border-orange" routerLink="/admin/jobs">
          <div class="stat-icon-wrap orange-icon">💼</div>
          <div class="stat-body">
            <div class="stat-title">Job Postings</div>
            <div class="stat-value text-orange">{{ data?.totalJobs || 0 }}</div>
          </div>
        </div>
        <div class="stat-card border-teal" routerLink="/admin/applications">
          <div class="stat-icon-wrap teal-icon">📄</div>
          <div class="stat-body">
            <div class="stat-title">Applications</div>
            <div class="stat-value text-teal">{{ data?.totalApplications || 0 }}</div>
          </div>
        </div>
        <div class="stat-card border-green">
          <div class="stat-icon-wrap green-icon">✅</div>
          <div class="stat-body">
            <div class="stat-title">Selected</div>
            <div class="stat-value text-green">{{ data?.selectedCount || 0 }}</div>
          </div>
        </div>
        <div class="stat-card border-sky">
          <div class="stat-icon-wrap sky-icon">🟢</div>
          <div class="stat-body">
            <div class="stat-title">Open Jobs</div>
            <div class="stat-value text-sky">{{ data?.openJobs || 0 }}</div>
          </div>
        </div>
      </div>

      <!-- Scheduled Interviews Pipeline -->
      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">🗓️ Scheduled Interviews Pipeline</h2>
          <span class="section-hint">Upcoming recruitment activity</span>
        </div>
        <div class="pipeline-container">
          <div class="pipeline-empty" *ngIf="!scheduledInterviews || scheduledInterviews.length === 0">
            <div class="empty-icon">📂</div>
            <p>No interviews scheduled for the upcoming days.</p>
          </div>
          <div class="pipeline-list" *ngIf="scheduledInterviews && scheduledInterviews.length > 0">
            <div class="pipeline-item" *ngFor="let interview of scheduledInterviews">
              <div class="item-date">
                <span class="day">{{ interview.interviewDate | date:'dd' }}</span>
                <span class="month">{{ interview.interviewDate | date:'MMM' }}</span>
              </div>
              <div class="item-details">
                <span class="student-name">{{ interview.studentName }}</span>
                <span class="job-company">{{ interview.jobTitle }} &#64; {{ interview.companyName }}</span>
              </div>
              <div class="resume-actions" *ngIf="interview.resumeUrl">
                <a [href]="getResumeUrl(interview.resumeUrl)" target="_blank" rel="noopener" class="btn-resume btn-view" title="View Resume">
                  <span>👁️</span>
                </a>
                <a [href]="getResumeUrl(interview.resumeUrl)" [download]="interview.studentName + '-resume.pdf'" class="btn-resume btn-download" title="Download Resume">
                  <span>💾</span>
                </a>
              </div>
              <div class="item-status">
                <span class="status-badge">Interview</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="glass-panel section-card">
        <div class="section-header">
          <h2 class="section-title">Quick Actions</h2>
          <span class="section-hint">Tap to navigate</span>
        </div>
        <div class="action-grid">
          <button class="action-btn blue-btn" routerLink="/admin/students">
            <span class="action-icon">👤</span>
            <span class="action-label">Manage Students</span>
          </button>
          <button class="action-btn purple-btn" routerLink="/admin/companies">
            <span class="action-icon">🏢</span>
            <span class="action-label">Manage Companies</span>
          </button>
          <button class="action-btn orange-btn" routerLink="/admin/jobs">
            <span class="action-icon">💼</span>
            <span class="action-label">Review Jobs</span>
          </button>
          <button class="action-btn teal-btn" routerLink="/admin/applications">
            <span class="action-icon">📄</span>
            <span class="action-label">Track Applications</span>
          </button>
        </div>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Dashboard...</p>
    </div>
  `,
  styles: [`
    .main-content { padding-top: 2rem; padding-bottom: 5rem; }

    /* Welcome */
    .welcome-section {
      display: flex; justify-content: space-between; align-items: center;
      padding: 1.75rem 2rem; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;
    }
    .subtitle { color: var(--text-muted); margin-top: 0.25rem; font-size: 0.95rem; }
    .action-buttons { display: flex; gap: 1rem; }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.25rem;
      margin-bottom: 2rem;
    }
    @media (max-width: 900px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 600px) {
      .stats-grid { grid-template-columns: 1fr; }
    }
    .stat-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border-color);
      border-left: 4px solid transparent;
      border-radius: var(--radius-lg);
      padding: 1.25rem 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      box-shadow: var(--shadow-sm);
    }
    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-md);
    }
    .stat-card.border-blue   { border-left-color: #3b82f6; }
    .stat-card.border-purple { border-left-color: var(--accent-primary); }
    .stat-card.border-orange { border-left-color: var(--warning); }
    .stat-card.border-teal   { border-left-color: var(--success); }
    .stat-card.border-green  { border-left-color: #16a34a; }
    .stat-card.border-sky    { border-left-color: #0284c7; }

    .stat-icon-wrap {
      width: 46px; height: 46px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.4rem; flex-shrink: 0;
    }
    .blue-icon   { background: #dbeafe; }
    .purple-icon { background: #ede9fe; }
    .orange-icon { background: #ffedd5; }
    .teal-icon   { background: #ccfbf1; }
    .green-icon  { background: #dcfce7; }
    .sky-icon    { background: #e0f2fe; }

    .stat-body { display: flex; flex-direction: column; }
    .stat-title {
      font-size: 0.78rem; font-weight: 600; color: var(--text-muted);
      text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.25rem;
    }
    .stat-value { font-size: 2rem; font-weight: 700; line-height: 1; }
    .text-blue   { color: #3b82f6; }
    .text-purple { color: var(--accent-primary); }
    .text-orange { color: var(--warning); }
    .text-teal   { color: var(--success); }
    .text-green  { color: #16a34a; }
    .text-sky    { color: #0284c7; }

    /* Section Card */
    .section-card { padding: 1.75rem; margin-bottom: 2rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .section-title { font-size: 1.15rem; font-weight: 600; color: var(--text-primary); }
    .section-hint { font-size: 0.8rem; color: var(--text-muted); }

    /* Action Grid Buttons */
    .action-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
    .action-btn {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 0.6rem; padding: 1.5rem 1rem;
      border-radius: var(--radius-lg); border: 1px solid var(--border-color);
      background: var(--bg-secondary); cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease;
      font-family: inherit;
    }
    .action-btn:hover {
      transform: translateY(-3px);
      box-shadow: var(--shadow-md);
    }
    .action-btn.blue-btn:hover   { background: #eff6ff; border-color: #93c5fd; }
    .action-btn.purple-btn:hover { background: #f5f3ff; border-color: #c4b5fd; }
    .action-btn.orange-btn:hover { background: #fff7ed; border-color: #fed7aa; }
    .action-btn.teal-btn:hover   { background: #f0fdf4; border-color: #86efac; }
    .action-icon { font-size: 1.75rem; }
    .action-label { font-size: 0.9rem; font-weight: 600; color: var(--text-secondary); }

    /* Pipeline Styles */
    .pipeline-container { min-height: 100px; }
    .pipeline-empty { text-align: center; padding: 2rem; color: var(--text-muted); }
    .empty-icon { font-size: 2.5rem; margin-bottom: 0.5rem; opacity: 0.5; }
    
    .pipeline-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .pipeline-item {
      display: flex; align-items: center; gap: 1.25rem; padding: 1rem;
      background: var(--bg-primary); border: 1px solid var(--border-color);
      border-radius: 12px; transition: transform 0.2s;
    }
    .pipeline-item:hover { transform: translateX(5px); border-color: var(--accent-primary); }
    .item-date {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      width: 55px; height: 55px; background: var(--bg-tertiary); border-radius: 10px;
      color: var(--accent-primary); font-weight: 700; border: 1px solid var(--border-color);
    }
    .item-date .day { font-size: 1.2rem; line-height: 1; }
    .item-date .month { font-size: 0.7rem; text-transform: uppercase; }
    .item-details { flex: 1; display: flex; flex-direction: column; }
    .student-name { font-weight: 600; color: var(--text-primary); }
    .job-company { font-size: 0.85rem; color: var(--text-muted); }
    .status-badge {
      background: #dbeafe; color: #1d4ed8; padding: 0.3rem 0.75rem;
      border-radius: 999px; font-size: 0.75rem; font-weight: 700;
    }

    .resume-actions { display: flex; gap: 0.4rem; margin-right: 0.5rem; }
    .btn-resume {
      width: 34px; height: 34px; border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      text-decoration: none; transition: all 0.2s;
      border: 1px solid var(--border-color); font-size: 0.9rem;
    }
    .btn-view { background: #f8fafc; color: #475569; }
    .btn-view:hover { background: #f1f5f9; border-color: var(--accent-primary); color: var(--accent-primary); transform: scale(1.05); }
    .btn-download { background: #f0fdf4; color: #166534; border-color: #bbf7d0; }
    .btn-download:hover { background: #dcfce7; border-color: #10b981; transform: scale(1.05); }

    /* Loading */
    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class AdminDashboardComponent implements OnInit {
  user: AuthUser | null = null;
  data: any = null;
  loading = true;
  scheduledInterviews: any[] = [];

  constructor(
    private adminService: AdminService
  ) {
    const stored = sessionStorage.getItem('user');
    this.user = stored ? JSON.parse(stored) : null;
  }

  ngOnInit(): void {
    this.adminService.getReportSummary().subscribe({
      next: (res) => {
        this.data = res;
        this.loadInterviews();
      },
      error: (err) => {
        console.error('Error loading admin dashboard', err);
        this.loading = false;
      }
    });
  }

  loadInterviews(): void {
    this.adminService.getApplications().subscribe({
      next: (apps: any[]) => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        this.scheduledInterviews = apps
          .filter(a => {
            const isScheduled = a.status?.toLowerCase() === 'interview' || a.status === 'Interview Scheduled';
            if (!isScheduled) return false;
            const interviewDate = new Date(a.interviewDate || a.createdAt);
            return interviewDate >= now;
          })
          .map(a => ({
            studentName: a.studentName || a.student?.name || 'Student',
            jobTitle: a.jobTitle || a.job?.title || 'Job',
            companyName: a.companyName || a.company?.name || 'Company',
            interviewDate: new Date(a.interviewDate || a.createdAt),
            resumeUrl: a.studentResumeUrl || a.student?.resumeUrl
          }))
          .sort((a, b) => a.interviewDate.getTime() - b.interviewDate.getTime())
          .slice(0, 5);

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getResumeUrl(url: string | undefined): string {
    if (!url) return '';
    return url.startsWith('http') ? url : `http://localhost:5000${url}`;
  }
}
