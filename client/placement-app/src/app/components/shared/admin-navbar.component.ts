import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="nav-left">
          <div class="logo logo-admin">PIMS</div>
        </div>
        <div class="nav-center">
          <div class="nav-links">
            <a routerLink="/admin/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="nav-link">Dashboard</a>
            <a routerLink="/admin/students" routerLinkActive="active" class="nav-link">Students</a>
            <a routerLink="/admin/companies" routerLinkActive="active" class="nav-link">Companies</a>
            <a routerLink="/admin/jobs" routerLinkActive="active" class="nav-link">Jobs</a>
            <a routerLink="/admin/applications" routerLinkActive="active" class="nav-link">Applications</a>
            <a routerLink="/admin/interviews" routerLinkActive="active" class="nav-link">Interviews</a>
            <a routerLink="/admin/reports" routerLinkActive="active" class="nav-link">Reports</a>
          </div>
        </div>
        <div class="nav-right">
          <button (click)="logout()" class="btn-logout">Logout</button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .nav-header { padding: 0.75rem 0; margin-bottom: 2rem; position: sticky; top: 0; z-index: 50; background: var(--bg-secondary) !important; border-bottom: 1px solid var(--border-color); box-shadow: var(--shadow-sm); }
    .nav-content { display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
    .nav-left { flex: 0 0 170px; }
    .nav-center { flex: 1; display: flex; justify-content: center; }
    .nav-right { flex: 0 0 150px; display: flex; justify-content: flex-end; }
    .logo { font-size: 1.45rem; font-weight: 800; letter-spacing: -0.8px; }
    .logo-admin { color: #dc2626; }
    .nav-links { display: flex; gap: 0.5rem; align-items: center; background: var(--bg-tertiary); padding: 0.4rem; border-radius: 12px; border: 1px solid var(--border-color); flex-wrap: wrap; justify-content: center; }
    .nav-link { font-weight: 500; color: var(--text-secondary); padding: 0.5rem 0.9rem; border-radius: 8px; transition: all 0.2s; font-size: 0.9rem; }
    .nav-link:hover { color: #dc2626; background: rgba(220, 38, 38, 0.06); }
    .nav-link.active { color: white !important; background: #dc2626; box-shadow: 0 4px 12px -2px rgba(220, 38, 38, 0.32); }
    .btn-logout { background: #e74c3c; color: white; border: none; padding: 0.5rem 1.25rem; border-radius: 8px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: all 0.2s; box-shadow: 0 4px 12px -2px rgba(231, 76, 60, 0.3); }
    .btn-logout:hover { background: #c0392b; transform: translateY(-1px); box-shadow: 0 6px 15px -2px rgba(231, 76, 60, 0.4); }

    @media (max-width: 960px) {
      .nav-content { flex-direction: column; align-items: stretch; }
      .nav-left, .nav-right { flex: none; }
      .nav-center { justify-content: stretch; }
      .nav-right { justify-content: center; }
      .nav-left { text-align: center; }
    }
  `]
})
export class AdminNavbarComponent {
  constructor(private authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
