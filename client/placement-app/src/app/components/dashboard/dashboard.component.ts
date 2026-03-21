import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService, DashboardData } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">
      <h2>Dashboard</h2>
      <div class="cards">
        <div class="card" routerLink="/students">
          <h3>Students</h3>
          <p class="count">{{ data?.students || 0 }}</p>
        </div>
        <div class="card" routerLink="/companies">
          <h3>Companies</h3>
          <p class="count">{{ data?.companies || 0 }}</p>
        </div>
        <div class="card" routerLink="/jobs">
          <h3>Jobs</h3>
          <p class="count">{{ data?.jobs || 0 }}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 20px; }
    h2 { color: #2c3e50; margin-bottom: 20px; }
    .cards { display: flex; gap: 20px; flex-wrap: wrap; }
    .card {
      background: #fff;
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 30px;
      min-width: 200px;
      text-align: center;
      cursor: pointer;
      transition: box-shadow 0.3s;
    }
    .card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
    .card h3 { color: #2c3e50; margin: 0 0 10px; }
    .count { font-size: 36px; font-weight: bold; color: #3498db; margin: 0; }
  `]
})
export class DashboardComponent implements OnInit {
  data: DashboardData | null = null;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.dashboardService.getCounts().subscribe({
      next: (data) => this.data = data,
      error: (err) => console.error('Error loading dashboard', err)
    });
  }
}
