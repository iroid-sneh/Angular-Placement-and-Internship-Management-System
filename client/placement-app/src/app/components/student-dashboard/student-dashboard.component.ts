import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">
      <h2>Welcome, {{ data?.student?.name || 'Student' }}</h2>
      <div class="info-bar">
        <span><strong>Department:</strong> {{ data?.student?.department }}</span>
        <span><strong>Year:</strong> {{ data?.student?.year }}</span>
        <span><strong>CGPA:</strong> {{ data?.student?.cgpa }}</span>
      </div>

      <div class="cards">
        <div class="card card-jobs" routerLink="/student/jobs">
          <h3>Available Jobs</h3>
          <p class="count">{{ data?.totalJobs || 0 }}</p>
          <span class="card-action">Browse Jobs</span>
        </div>
        <div class="card card-applied">
          <h3>My Applications</h3>
          <p class="count">{{ data?.appliedCount || 0 }}</p>
          <span class="card-action">View Below</span>
        </div>
      </div>

      <!-- Resume Section -->
      <div class="section resume-section">
        <h3>My Resume</h3>
        <div class="message success" *ngIf="resumeSuccess">{{ resumeSuccess }}</div>
        <div class="message error" *ngIf="resumeError">{{ resumeError }}</div>

        <div class="resume-status" *ngIf="data?.student?.resume">
          <div class="resume-info">
            <span class="resume-icon">&#128196;</span>
            <div>
              <p class="resume-name">{{ data.student.resumeOriginalName }}</p>
              <p class="resume-hint">Resume uploaded</p>
            </div>
          </div>
          <div class="resume-actions">
            <a [href]="'http://localhost:5000/uploads/resumes/' + data.student.resume" target="_blank" class="btn btn-view">View</a>
            <button class="btn btn-delete" (click)="deleteResume()">Remove</button>
          </div>
        </div>

        <div class="upload-area" *ngIf="!data?.student?.resume">
          <p *ngIf="!selectedFile">No resume uploaded. Upload your resume to apply for jobs.</p>
          <p *ngIf="selectedFile" class="selected-file">Selected: {{ selectedFile.name }} ({{ formatSize(selectedFile.size) }})</p>
          <div class="upload-actions">
            <label class="btn btn-secondary upload-btn">
              Choose File
              <input type="file" accept=".pdf,.doc,.docx" (change)="onFileSelect($event)" hidden>
            </label>
            <button class="btn btn-primary" *ngIf="selectedFile" (click)="uploadResume()" [disabled]="uploading">
              {{ uploading ? 'Uploading...' : 'Upload Resume' }}
            </button>
          </div>
          <p class="file-hint">Accepted: PDF, DOC, DOCX (Max 50MB)</p>
        </div>
      </div>

      <div class="section" *ngIf="data?.applications?.length > 0">
        <h3>My Applications</h3>
        <table>
          <thead>
            <tr>
              <th>Job Title</th>
              <th>Company</th>
              <th>Type</th>
              <th>Package/Stipend</th>
              <th>Status</th>
              <th>Applied Date</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let app of data.applications">
              <td>{{ app.jobId?.title || 'N/A' }}</td>
              <td>{{ app.jobId?.companyId?.name || 'N/A' }}</td>
              <td><span class="badge" [class.badge-job]="app.jobId?.type === 'Job'" [class.badge-intern]="app.jobId?.type === 'Internship'">{{ app.jobId?.type }}</span></td>
              <td>{{ app.jobId?.packageOrStipend || 'N/A' }}</td>
              <td>
                <span class="status-badge"
                  [class.status-pending]="app.status === 'pending'"
                  [class.status-approved]="app.status === 'approved'"
                  [class.status-rejected]="app.status === 'rejected'">
                  {{ app.status || 'pending' }}
                </span>
              </td>
              <td>{{ app.appliedDate | date:'mediumDate' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="section" *ngIf="data?.applications?.length === 0">
        <h3>My Applications</h3>
        <p class="empty">No applications yet. <a routerLink="/student/jobs">Browse jobs</a> to apply.</p>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 30px; }
    h2 { color: #2c3e50; margin: 0 0 10px; }
    .info-bar { display: flex; gap: 25px; color: #7f8c8d; margin-bottom: 25px; font-size: 14px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; margin-bottom: 30px; }
    .card {
      background: #fff; border-radius: 12px; padding: 25px; text-align: center;
      cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
    }
    .card:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.1); }
    .card h3 { margin: 0 0 8px; color: #555; font-size: 14px; text-transform: uppercase; }
    .count { font-size: 36px; font-weight: bold; margin: 0 0 8px; }
    .card-jobs .count { color: #3498db; }
    .card-applied .count { color: #2ecc71; }
    .card-action { font-size: 12px; color: #3498db; }
    .section { background: #fff; padding: 20px; border-radius: 12px; margin-bottom: 20px; }
    .section h3 { color: #2c3e50; margin: 0 0 15px; }
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 15px; }
    .success { background: #d4edda; color: #155724; }
    .error { background: #f8d7da; color: #721c24; }
    .resume-section { border: 2px dashed #ddd; }
    .resume-status { display: flex; justify-content: space-between; align-items: center; }
    .resume-info { display: flex; align-items: center; gap: 12px; }
    .resume-icon { font-size: 32px; }
    .resume-name { margin: 0; font-weight: 600; color: #2c3e50; }
    .resume-hint { margin: 4px 0 0; font-size: 12px; color: #27ae60; }
    .resume-actions { display: flex; gap: 10px; }
    .btn { padding: 8px 18px; border: none; border-radius: 6px; cursor: pointer; font-size: 13px; font-weight: 600; text-decoration: none; display: inline-block; }
    .btn-primary { background: #3498db; color: #fff; }
    .btn-primary:hover { background: #2980b9; }
    .btn-primary:disabled { background: #95a5a6; cursor: not-allowed; }
    .btn-secondary { background: #ecf0f1; color: #2c3e50; }
    .btn-secondary:hover { background: #ddd; }
    .btn-view { background: #27ae60; color: #fff; }
    .btn-view:hover { background: #219a52; }
    .btn-delete { background: #e74c3c; color: #fff; }
    .btn-delete:hover { background: #c0392b; }
    .upload-area { text-align: center; padding: 15px 0; }
    .upload-area p { color: #7f8c8d; margin-bottom: 15px; }
    .selected-file { color: #2c3e50 !important; font-weight: 600; }
    .upload-actions { display: flex; justify-content: center; gap: 10px; margin-bottom: 10px; }
    .upload-btn { cursor: pointer; }
    .file-hint { font-size: 12px; color: #95a5a6; margin: 0; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f9fa; font-weight: 600; color: #555; }
    tr:hover { background: #f5f5f5; }
    .badge { padding: 3px 10px; border-radius: 12px; font-size: 12px; color: #fff; }
    .badge-job { background: #27ae60; }
    .badge-intern { background: #8e44ad; }
    .empty { color: #7f8c8d; }
    .empty a { color: #3498db; }
    .status-badge {
      padding: 3px 10px; border-radius: 12px; font-size: 12px;
      text-transform: capitalize; font-weight: 600;
    }
    .status-pending { background: #fff3cd; color: #856404; }
    .status-approved { background: #d4edda; color: #155724; }
    .status-rejected { background: #f8d7da; color: #721c24; }
  `]
})
export class StudentDashboardComponent implements OnInit {
  data: any = null;
  selectedFile: File | null = null;
  uploading = false;
  resumeSuccess = '';
  resumeError = '';

  constructor(private http: HttpClient, private authService: AuthService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    const user = this.authService.getUser();
    if (user?.profileId) {
      this.http.get(`http://localhost:5000/api/dashboard/student/${user.profileId}`).subscribe({
        next: (data) => this.data = data,
        error: (err) => console.error('Error loading dashboard', err)
      });
    }
  }

  onFileSelect(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      this.resumeError = 'File size exceeds 50MB limit';
      this.selectedFile = null;
      return;
    }

    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      this.resumeError = 'Only PDF and DOC/DOCX files are allowed';
      this.selectedFile = null;
      return;
    }

    this.selectedFile = file;
    this.resumeError = '';
  }

  uploadResume(): void {
    if (!this.selectedFile) return;

    this.uploading = true;
    const formData = new FormData();
    formData.append('resume', this.selectedFile);

    this.http.post('http://localhost:5000/api/upload/resume', formData).subscribe({
      next: () => {
        this.uploading = false;
        this.selectedFile = null;
        this.resumeSuccess = 'Resume uploaded successfully!';
        setTimeout(() => this.resumeSuccess = '', 3000);
        this.loadDashboard();
      },
      error: (err) => {
        this.uploading = false;
        this.resumeError = err.error?.message || 'Failed to upload resume';
        setTimeout(() => this.resumeError = '', 3000);
      }
    });
  }

  deleteResume(): void {
    if (!confirm('Are you sure you want to remove your resume?')) return;

    this.http.delete('http://localhost:5000/api/upload/resume').subscribe({
      next: () => {
        this.resumeSuccess = 'Resume removed successfully';
        setTimeout(() => this.resumeSuccess = '', 3000);
        this.loadDashboard();
      },
      error: (err) => {
        this.resumeError = err.error?.message || 'Failed to remove resume';
        setTimeout(() => this.resumeError = '', 3000);
      }
    });
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
}
