import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-resume',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Top Navigation -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="logo">PIMS Student</div>
        <div class="nav-links">
          <a routerLink="/student/dashboard" class="nav-link">Dashboard</a>
          <a routerLink="/student/jobs" class="nav-link">Jobs</a>
          <a routerLink="/student/applications" class="nav-link">Applications</a>
          <a routerLink="/student/profile" class="nav-link">Profile</a>
          <a routerLink="/student/resume" class="nav-link active">Resume</a>
          <button (click)="logout()" class="btn-secondary btn-sm">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <div class="flex-between align-center mb-4">
        <h1 class="page-title">Manage Resume</h1>
      </div>

      <div class="glass-panel section-card resume-card">
        <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
        <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

        <div class="current-resume-box" *ngIf="currentResumeUrl">
          <div class="resume-icon">📄</div>
          <div class="resume-info">
            <h3 class="text-primary font-semibold">Your Current Resume</h3>
            <p class="text-sm text-muted">Uploaded and active for job applications.</p>
          </div>
          <a [href]="currentResumeUrl" target="_blank" class="btn-secondary">View / Download</a>
        </div>

        <div class="current-resume-box mb-4 no-resume" *ngIf="!currentResumeUrl">
          <div class="resume-info">
            <h3 class="text-warning font-semibold">No Resume Uploaded</h3>
            <p class="text-sm text-muted">You must upload a resume before applying to jobs.</p>
          </div>
        </div>

        <div class="upload-area">
          <h3 class="upload-title">Upload New Resume</h3>
          <p class="text-sm text-muted mb-4">Upload a PDF file (max 5MB). This will replace your current resume.</p>
          
          <input type="file" id="resume" class="file-input" (change)="onFileSelected($event)" accept=".pdf">
          <label for="resume" class="file-label">
            <span class="file-icon">📁</span>
            <span>{{ selectedFile ? selectedFile.name : 'Choose a PDF file...' }}</span>
          </label>
          
          <button class="btn-primary mt-4 w-full" [disabled]="!selectedFile || uploading" (click)="uploadResume()">
            {{ uploading ? 'Uploading...' : 'Upload Resume' }}
          </button>
        </div>
      </div>
    </div>
    
    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading Resume Data...</p>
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

    .main-content { padding-bottom: 5rem; }
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-4 { margin-top: 1.5rem; }
    .text-sm { font-size: 0.875rem; }
    .text-muted { color: var(--text-muted); }
    .text-primary { color: var(--text-primary); }
    .text-warning { color: var(--warning); }
    .font-semibold { font-weight: 600; }
    
    .section-card { padding: 2rem; margin-bottom: 2rem; max-width: 600px; margin: 0 auto; }
    
    .message { padding: 10px 15px; border-radius: var(--radius-md); margin-bottom: 1.5rem; font-size: 0.9rem; }
    .success { background: rgba(16, 185, 129, 0.1); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); }
    .error { background: rgba(239, 68, 68, 0.1); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3); }

    .current-resume-box { display: flex; align-items: center; gap: 1.5rem; padding: 1.5rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: var(--radius-lg); margin-bottom: 2rem; }
    .no-resume { border-color: rgba(245, 158, 11, 0.3); background: rgba(245, 158, 11, 0.05); }
    .resume-icon { font-size: 2.5rem; }
    .resume-info { flex: 1; }
    .resume-info h3 { margin-bottom: 0.25rem; font-size: 1.1rem; }

    .upload-area { padding: 1.5rem; background: rgba(0,0,0,0.2); border-radius: var(--radius-md); text-align: center; }
    .upload-title { font-size: 1.1rem; font-weight: 600; margin-bottom: 0.5rem; color: var(--text-primary); }
    
    .file-input { display: none; }
    .file-label { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem; padding: 2rem; border: 2px dashed rgba(255,255,255,0.2); border-radius: var(--radius-md); cursor: pointer; transition: var(--transition); color: var(--text-secondary); }
    .file-label:hover { border-color: var(--accent-primary); color: var(--text-primary); background: rgba(99, 102, 241, 0.05); }
    .file-icon { font-size: 2rem; }
    
    .w-full { width: 100%; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid rgba(255,255,255,0.1); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class StudentResumeComponent implements OnInit {
  currentResumeUrl: string | null = null;
  selectedFile: File | null = null;
  loading = true;
  uploading = false;
  successMsg = '';
  errorMsg = '';

  constructor(
    private studentService: StudentService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.studentService.getProfile().subscribe({
      next: (res: any) => {
        if (res.resumeUrl) {
          this.currentResumeUrl = res.resumeUrl;
        } else if (res.resume) {
          this.currentResumeUrl = `http://localhost:5000/uploads/resumes/${res.resume}`;
        }
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load profile parameters';
        this.loading = false;
      }
    });
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0] || null;
    this.errorMsg = '';
    this.successMsg = '';
  }

  uploadResume(): void {
    if (!this.selectedFile) return;

    const formData = new FormData();
    formData.append('resume', this.selectedFile);

    this.uploading = true;
    this.studentService.uploadResume(formData).subscribe({
      next: (res: any) => {
        this.uploading = false;
        this.successMsg = 'Resume uploaded successfully!';
        this.currentResumeUrl = res.resumeUrl || (res.student && res.student.resume ? `http://localhost:5000/uploads/resumes/${res.student.resume}` : null);
        this.selectedFile = null;
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        this.uploading = false;
        this.errorMsg = err.error?.message || 'Failed to upload resume';
        setTimeout(() => this.errorMsg = '', 3000);
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
