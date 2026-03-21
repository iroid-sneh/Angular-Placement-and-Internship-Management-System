import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">
      <h2>Admin Dashboard</h2>
      <div class="cards">
        <div class="card card-students" routerLink="/admin/students">
          <div class="card-icon">&#128100;</div>
          <div class="card-info">
            <h3>Students</h3>
            <p class="count">{{ data?.students || 0 }}</p>
          </div>
        </div>
        <div class="card card-companies" routerLink="/admin/companies">
          <div class="card-icon">&#127970;</div>
          <div class="card-info">
            <h3>Companies</h3>
            <p class="count">{{ data?.companies || 0 }}</p>
          </div>
        </div>
        <div class="card card-jobs" routerLink="/admin/jobs">
          <div class="card-icon">&#128188;</div>
          <div class="card-info">
            <h3>Jobs</h3>
            <p class="count">{{ data?.jobs || 0 }}</p>
          </div>
        </div>
        <div class="card card-apps" routerLink="/admin/applications">
          <div class="card-icon">&#128196;</div>
          <div class="card-info">
            <h3>Applications</h3>
            <p class="count">{{ data?.applications || 0 }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 30px; }
    h2 { color: #2c3e50; margin-bottom: 25px; font-size: 24px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
    .card {
      background: #fff; border-radius: 12px; padding: 25px;
      display: flex; align-items: center; gap: 15px;
      cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
      border-left: 4px solid;
    }
    .card:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.1); }
    .card-students { border-color: #3498db; }
    .card-companies { border-color: #2ecc71; }
    .card-jobs { border-color: #f39c12; }
    .card-apps { border-color: #9b59b6; }
    .card-icon { font-size: 36px; }
    .card-info h3 { margin: 0 0 5px; color: #555; font-size: 14px; text-transform: uppercase; }
    .count { font-size: 32px; font-weight: bold; color: #2c3e50; margin: 0; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  data: any = null;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getCounts().subscribe({
      next: (data) => this.data = data,
      error: (err) => console.error('Error loading dashboard', err)
    });
  }
}
