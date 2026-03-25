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
    <!-- Top Navigation Area -->
    <nav class="glass-panel nav-header">
      <div class="container nav-content">
        <div class="nav-left">
          <div class="logo">PIMS</div>
        </div>
        <div class="nav-center">
          <div class="nav-links">
            <a routerLink="/student/dashboard" class="nav-link">Dashboard</a>
            <a routerLink="/student/jobs" class="nav-link">Jobs</a>
            <a routerLink="/student/applications" class="nav-link">Applications</a>
            <a routerLink="/student/profile" class="nav-link">Profile</a>
            <a routerLink="/student/resume" class="nav-link active">Resume</a>
          </div>
        </div>
        <div class="nav-right">
          <button (click)="logout()" class="btn-logout">Logout</button>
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
            <h3 class="resume-status-title">Your Current Resume</h3>
            <p class="text-xs text-muted">Uploaded and active for job applications.</p>
          </div>
          <div class="resume-actions">
            <a *ngIf="currentResumeUrl" [href]="currentResumeUrl" target="_blank" rel="noopener noreferrer" class="btn-view">View Resume</a>
            <button (click)="downloadResume()" class="btn-download">Download</button>
          </div>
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
    .flex-between { display: flex; justify-content: space-between; }
    .align-center { align-items: center; }
    .mb-4 { margin-bottom: 1.5rem; }
    .mt-4 { margin-top: 1.5rem; }
    .text-sm { font-size: 0.875rem; }
    .text-xs { font-size: 0.75rem; }
    .text-muted { color: var(--text-muted); }
    .text-warning { color: var(--warning); }
    .font-semibold { font-weight: 600; }
    
    .section-card { padding: 2.5rem; margin-bottom: 2rem; max-width: 650px; margin: 0 auto; border-radius: 20px; background: white; border: 1px solid var(--border-color); box-shadow: 0 10px 30px rgba(0,0,0,0.05); }
    
    .message { padding: 1rem 1.5rem; border-radius: 12px; margin-bottom: 1.5rem; font-size: 0.95rem; }
    .success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }

    .current-resume-box { display: flex; align-items: center; gap: 1.5rem; padding: 1.5rem; background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 16px; margin-bottom: 2.5rem; }
    .no-resume { border-color: #fcd34d; background: #fffbeb; }
    .resume-icon { font-size: 2.5rem; }
    .resume-info { flex: 1; }
    .resume-status-title { margin-bottom: 0.25rem; font-size: 1.15rem; font-weight: 700; color: var(--text-primary); }
    
    .resume-actions { display: flex; gap: 0.75rem; }
    .btn-view, .btn-download { padding: 0.6rem 1.25rem; border-radius: 10px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: all 0.2s; text-decoration: none; border: none; }
    
    .btn-view { background: white; color: var(--text-secondary); border: 1px solid var(--border-color); }
    .btn-view:hover { background: var(--bg-tertiary); border-color: #cbd5e1; transform: translateY(-1px); }
    
    .btn-download { background: var(--accent-primary); color: white; }
    .btn-download:hover { background: var(--accent-hover); transform: translateY(-1px); }

    .upload-area { padding: 2rem; background: var(--bg-tertiary); border-radius: 16px; text-align: center; border: 1px solid var(--border-color); }
    .upload-title { font-size: 1.2rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-primary); }
    
    .file-input { display: none; }
    .file-label { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; padding: 2.5rem 2rem; border: 2px dashed #cbd5e1; border-radius: 16px; cursor: pointer; transition: all 0.3s; color: var(--text-secondary); background: white; }
    .file-label:hover { border-color: var(--accent-primary); color: var(--accent-primary); background: var(--accent-light); }
    .file-icon { font-size: 2.5rem; }
    
    .w-full { width: 100%; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 40px; height: 40px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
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
    const baseUrl = 'http://localhost:5000';
    this.studentService.getProfile().subscribe({
      next: (res: any) => {
        if (res.resumeUrl) {
          this.currentResumeUrl = res.resumeUrl.startsWith('http') ? res.resumeUrl : `${baseUrl}${res.resumeUrl.startsWith('/') ? '' : '/'}${res.resumeUrl}`;
        } else if (res.resume) {
          this.currentResumeUrl = `${baseUrl}/resumes/${res.resume}`;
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
        const baseUrl = 'http://localhost:5000';
        this.uploading = false;
        this.successMsg = 'Resume uploaded successfully!';
        
        let url = res.resumeUrl || (res.student && res.student.resume ? `/resumes/${res.student.resume}` : null);
        if (url && !url.startsWith('http')) {
           url = `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
        }
        this.currentResumeUrl = url;
        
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

  async downloadResume(): Promise<void> {
    if (!this.currentResumeUrl) return;

    try {
      // If it's a blob/object URL already, just use it
      if (this.currentResumeUrl.startsWith('blob:')) {
          const link = document.createElement('a');
          link.href = this.currentResumeUrl;
          link.download = 'resume.pdf';
          link.click();
          return;
      }

      // Fetch the file to ensure we get a clean blob (helps with browser view issues)
      const response = await fetch(this.currentResumeUrl);
      if (!response.ok) throw new Error('Network response was not ok');
      
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Revoke after a short delay to ensure browser handled the click
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 100);
      
      this.successMsg = 'Download started...';
      setTimeout(() => this.successMsg = '', 3000);
    } catch (err) {
      console.error('Download error:', err);
      // Fallback: direct link open if fetch fails (CORS etc)
      window.open(this.currentResumeUrl, '_blank');
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
