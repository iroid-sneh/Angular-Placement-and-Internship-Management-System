import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService, AuthUser } from '../../services/auth.service';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Admin</div>
        <div class="nav-links">
          <a routerLink="/admin/dashboard" class="nav-link active">Dashboard</a>
          <a routerLink="/admin/students" class="nav-link">Students</a>
          <a routerLink="/admin/companies" class="nav-link">Companies</a>
          <a routerLink="/admin/jobs" class="nav-link">Jobs</a>
          <a routerLink="/admin/applications" class="nav-link">Applications</a>
          <a routerLink="/admin/reports" class="nav-link">Reports</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <!-- Welcome Section -->
      <div class="welcome-section glass-panel">
        <div>
          <h1 class="page-title">Admin Dashboard</h1>
          <p class="text-muted">Overview of platform activity and metrics.</p>
        </div>
        <div class="action-buttons">
          <button class="btn-primary" routerLink="/admin/reports">Generate Reports</button>
        </div>
      </div>

      <!-- Stats Row -->
      <div class="stats-grid">
        <div class="stat-card glass-panel border-blue" routerLink="/admin/students">
          <div class="stat-title">Total Students</div>
          <div class="stat-value text-blue">{{ data?.totalStudents || 0 }}</div>
        </div>
        <div class="stat-card glass-panel border-purple" routerLink="/admin/companies">
          <div class="stat-title">Total Companies</div>
          <div class="stat-value text-purple">{{ data?.totalCompanies || 0 }}</div>
        </div>
        <div class="stat-card glass-panel border-orange" routerLink="/admin/jobs">
          <div class="stat-title">Active Jobs</div>
          <div class="stat-value text-orange">{{ data?.totalJobs || 0 }}</div>
        </div>
        <div class="stat-card glass-panel border-teal" routerLink="/admin/applications">
          <div class="stat-title">Applications</div>
          <div class="stat-value text-teal">{{ data?.totalApplications || 0 }}</div>
        </div>
      </div>

      <div class="content-grid" style="grid-template-columns: 1fr;">
        <div class="glass-panel section-card">
          <div class="section-header">
            <h2 class="section-title">Quick Actions</h2>
          </div>
          <div class="action-grid">
            <button class="btn-secondary py-4" routerLink="/admin/students">Manage Students</button>
            <button class="btn-secondary py-4" routerLink="/admin/companies">Manage Companies</button>
            <button class="btn-secondary py-4" routerLink="/admin/jobs">Review Jobs</button>
            <button class="btn-secondary py-4" routerLink="/admin/applications">Track Applications</button>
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
    .nav-header { padding: 1rem 0; margin-bottom: 2rem; position: sticky; top: 0; z-index: 50; }
    .nav-content { display: flex; justify-content: space-between; align-items: center; }
    .logo { font-size: 1.5rem; font-weight: 700; color: var(--danger); letter-spacing: -0.5px; }
    .nav-links { display: flex; gap: 1.5rem; align-items: center; }
    .nav-link { font-weight: 500; color: var(--text-secondary); }
    .nav-link:hover, .nav-link.active { color: var(--text-primary); }
    .btn-sm { padding: 0.4rem 1rem; font-size: 0.875rem; border-radius: var(--radius-sm); border: none; font-weight: 600; cursor: pointer; transition: var(--transition); }

    .main-content { padding-bottom: 5rem; }
    .welcome-section { display: flex; justify-content: space-between; align-items: center; padding: 2rem; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
    .text-muted { color: var(--text-muted); }
    .action-buttons { display: flex; gap: 1rem; }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .stat-card { padding: 1.5rem; border-top: 4px solid transparent; cursor: pointer; transition: transform 0.2s, background 0.2s; }
    .stat-card:hover { transform: translateY(-3px); background: rgba(20, 20, 31, 0.8); }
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

    .content-grid { display: grid; gap: 2rem; }
    .section-card { padding: 1.5rem; margin-bottom: 2rem; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .section-title { font-size: 1.25rem; font-weight: 600; color: var(--text-primary); }

    .action-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; }
    .py-4 { padding-top: 1rem; padding-bottom: 1rem; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class AdminDashboardComponent implements OnInit {
  user: AuthUser | null = null;
  data: any = null;
  loading = true;

  constructor(
    private authService: AuthService,
    private adminService: AdminService
  ) {
    this.user = this.authService.getUser();
  }

  ngOnInit(): void {
    this.adminService.getReportSummary().subscribe({
      next: (res) => {
        this.data = res;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading admin dashboard', err);
        this.loading = false;
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
