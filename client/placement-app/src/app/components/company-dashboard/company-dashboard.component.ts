import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { ApplicationService } from '../../services/application.service';

@Component({
  selector: 'app-company-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">
      <h2>{{ data?.company?.name || 'Company' }} Dashboard</h2>
      <div class="info-bar">
        <span><strong>HR:</strong> {{ data?.company?.hrName }}</span>
        <span><strong>Location:</strong> {{ data?.company?.location }}</span>
        <span><strong>Email:</strong> {{ data?.company?.email }}</span>
      </div>

      <div class="cards">
        <div class="card card-jobs" routerLink="/company/jobs">
          <h3>Posted Jobs</h3>
          <p class="count">{{ data?.totalJobs || 0 }}</p>
          <span class="card-action">Manage Jobs</span>
        </div>
        <div class="card card-apps">
          <h3>Total Applications</h3>
          <p class="count">{{ data?.totalApplications || 0 }}</p>
          <span class="card-action">View Below</span>
        </div>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="section" *ngIf="data?.applications?.length > 0">
        <h3>Received Applications</h3>
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Department</th>
              <th>CGPA</th>
              <th>Job Title</th>
              <th>Resume</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let app of data.applications">
              <td>{{ app.studentId?.name || 'N/A' }}</td>
              <td>{{ app.studentId?.department || 'N/A' }}</td>
              <td>{{ app.studentId?.cgpa || 'N/A' }}</td>
              <td>{{ app.jobId?.title || 'N/A' }}</td>
              <td>
                <a *ngIf="app.studentId?.resume"
                   [href]="'http://localhost:5000/uploads/resumes/' + app.studentId.resume"
                   target="_blank" class="btn-resume">
                  View Resume
                </a>
                <span *ngIf="!app.studentId?.resume" class="no-resume">Not uploaded</span>
              </td>
              <td>
                <span class="status-badge"
                  [class.status-pending]="app.status === 'pending'"
                  [class.status-approved]="app.status === 'approved'"
                  [class.status-rejected]="app.status === 'rejected'">
                  {{ app.status || 'pending' }}
                </span>
              </td>
              <td>
                <div class="action-btns">
                  <button class="btn btn-sm btn-approve"
                    *ngIf="app.status !== 'approved'"
                    (click)="updateStatus(app._id, 'approved')">
                    Approve
                  </button>
                  <button class="btn btn-sm btn-reject"
                    *ngIf="app.status !== 'rejected'"
                    (click)="updateStatus(app._id, 'rejected')">
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="section" *ngIf="data?.applications?.length === 0">
        <h3>Received Applications</h3>
        <p class="empty">No applications received yet.</p>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 30px; }
    h2 { color: #2c3e50; margin: 0 0 10px; }
    .info-bar { display: flex; gap: 25px; color: #7f8c8d; margin-bottom: 25px; font-size: 14px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; margin-bottom: 20px; }
    .card {
      background: #fff; border-radius: 12px; padding: 25px; text-align: center;
      cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
    }
    .card:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.1); }
    .card h3 { margin: 0 0 8px; color: #555; font-size: 14px; text-transform: uppercase; }
    .count { font-size: 36px; font-weight: bold; margin: 0 0 8px; }
    .card-jobs .count { color: #f39c12; }
    .card-apps .count { color: #9b59b6; }
    .card-action { font-size: 12px; color: #3498db; }
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 15px; }
    .success { background: #d4edda; color: #155724; }
    .error { background: #f8d7da; color: #721c24; }
    .section { background: #fff; padding: 20px; border-radius: 12px; }
    .section h3 { color: #2c3e50; margin: 0 0 15px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f9fa; font-weight: 600; color: #555; }
    tr:hover { background: #f5f5f5; }
    .btn-resume {
      background: #3498db; color: #fff; padding: 4px 12px; border-radius: 4px;
      text-decoration: none; font-size: 12px; font-weight: 600;
    }
    .btn-resume:hover { background: #2980b9; }
    .no-resume { color: #95a5a6; font-size: 12px; font-style: italic; }
    .status-badge {
      padding: 3px 10px; border-radius: 12px; font-size: 12px;
      text-transform: capitalize; font-weight: 600;
    }
    .status-pending { background: #fff3cd; color: #856404; }
    .status-approved { background: #d4edda; color: #155724; }
    .status-rejected { background: #f8d7da; color: #721c24; }
    .action-btns { display: flex; gap: 6px; }
    .btn { border: none; border-radius: 4px; cursor: pointer; font-weight: 600; }
    .btn-sm { padding: 4px 12px; font-size: 12px; }
    .btn-approve { background: #27ae60; color: #fff; }
    .btn-approve:hover { background: #219a52; }
    .btn-reject { background: #e74c3c; color: #fff; }
    .btn-reject:hover { background: #c0392b; }
    .empty { color: #7f8c8d; }
  `]
})
export class CompanyDashboardComponent implements OnInit {
  data: any = null;
  successMsg = '';
  errorMsg = '';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private applicationService: ApplicationService
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    const user = this.authService.getUser();
    if (user?.profileId) {
      this.http.get(`http://localhost:5000/api/dashboard/company/${user.profileId}`).subscribe({
        next: (data) => this.data = data,
        error: (err) => console.error('Error loading dashboard', err)
      });
    }
  }

  updateStatus(appId: string, status: string): void {
    this.applicationService.updateStatus(appId, status).subscribe({
      next: () => {
        this.successMsg = `Application ${status} successfully`;
        setTimeout(() => this.successMsg = '', 3000);
        this.loadDashboard();
      },
      error: (err) => {
        this.errorMsg = err.error?.message || `Failed to ${status} application`;
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }
}
