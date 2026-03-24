import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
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
            <a routerLink="/student/profile" class="nav-link active">Profile</a>
            <a routerLink="/student/resume" class="nav-link">Resume</a>
          </div>
        </div>
        <div class="nav-right">
          <button (click)="logout()" class="btn-logout">Logout</button>
        </div>
      </div>
    </nav>

    <div class="container main-content" *ngIf="!loading">
      <div class="profile-header mb-5">
        <div>
          <h1 class="page-title">My Profile</h1>
          <p class="text-muted">Manage your personal and academic information</p>
        </div>
        <button *ngIf="!isEditing" (click)="toggleEdit()" class="btn-primary">
          <span class="icon">✏️</span> Edit Profile
        </button>
      </div>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="glass-panel profile-container">
        <!-- Profile Sidebar / Avatar -->
        <div class="profile-sidebar">
          <div class="avatar-circle">
            {{ (profile.fullName || (authService.getUser()?.name) || 'S').charAt(0).toUpperCase() }}
          </div>
          <h2 class="profile-name">{{ profile.fullName || (authService.getUser()?.name) }}</h2>
          <p class="profile-email">{{ profile.email || (authService.getUser()?.email) }}</p>
          <div class="profile-badge badge-teal">Student</div>
        </div>

        <!-- Profile Form Content -->
        <div class="profile-content">
          <form (ngSubmit)="onSave()" #profileForm="ngForm">
            <div class="form-grid">
              <!-- Personal Info Section -->
              <div class="form-section">
                <h3 class="section-subtitle">Personal Information</h3>
                
                <div class="form-group mb-4">
                  <label class="form-label">Full Name</label>
                  <div class="view-value" *ngIf="!isEditing">{{ profile.fullName || authService.getUser()?.name || 'Loading...' }}</div>
                  <input type="text" class="form-control" name="fullName" [ngModel]="tempProfile.fullName || authService.getUser()?.name" disabled *ngIf="isEditing">
                  <small class="text-xs text-muted" *ngIf="isEditing">Name cannot be changed from profile</small>
                </div>

                <div class="form-group mb-4">
                  <label class="form-label">Email Address</label>
                  <div class="view-value" *ngIf="!isEditing">{{ profile.email || authService.getUser()?.email || 'Loading...' }}</div>
                  <input type="email" class="form-control" name="email" [ngModel]="tempProfile.email || authService.getUser()?.email" disabled *ngIf="isEditing">
                  <small class="text-xs text-muted" *ngIf="isEditing">Email cannot be changed</small>
                </div>

                <div class="form-group mb-0">
                  <label class="form-label">Phone Number</label>
                  <div class="view-value" *ngIf="!isEditing">{{ profile.phone || '-' }}</div>
                  <input type="text" class="form-control" name="phone" [(ngModel)]="tempProfile.phone" required *ngIf="isEditing" placeholder="10-digit phone number">
                </div>
              </div>

              <!-- Academic Info Section -->
              <div class="form-section">
                <h3 class="section-subtitle">Academic Details</h3>

                <div class="form-group mb-4">
                  <label class="form-label">Enrollment Number</label>
                  <div class="view-value" *ngIf="!isEditing">{{ profile.enrollmentNumber || '-' }}</div>
                  <input type="text" class="form-control" name="enrollmentNumber" [(ngModel)]="tempProfile.enrollmentNumber" required *ngIf="isEditing" placeholder="e.g. ENR-12345">
                </div>

                <div class="form-group mb-4">
                  <label class="form-label">Department</label>
                  <div class="view-value" *ngIf="!isEditing">{{ profile.department || '-' }}</div>
                  <input type="text" class="form-control" name="department" [(ngModel)]="tempProfile.department" required *ngIf="isEditing" placeholder="e.g. Computer Science">
                </div>

                <div class="form-row mb-4">
                  <div class="form-group half mb-0">
                    <label class="form-label">Year / Semester</label>
                    <div class="view-value" *ngIf="!isEditing">{{ profile.yearOrSemester || '-' }}</div>
                    <input type="text" class="form-control" name="yearOrSemester" [(ngModel)]="tempProfile.yearOrSemester" required *ngIf="isEditing" placeholder="e.g. Semester 6">
                  </div>
                  <div class="form-group half mb-0">
                    <label class="form-label">CGPA</label>
                    <div class="view-value" *ngIf="!isEditing">{{ profile.cgpa | number:'1.1-2' }}</div>
                    <input type="number" class="form-control" name="cgpa" [(ngModel)]="tempProfile.cgpa" required min="0" max="10" step="0.1" *ngIf="isEditing">
                  </div>
                </div>

                <div class="form-group mb-0">
                  <label class="form-label">Backlogs</label>
                  <div class="view-value" *ngIf="!isEditing">{{ profile.backlogs ?? '-' }}</div>
                  <input type="number" class="form-control" name="backlogs" [(ngModel)]="tempProfile.backlogs" required min="0" *ngIf="isEditing">
                </div>
              </div>
            </div>

            <!-- Skills Section -->
            <div class="form-section mt-5 pt-4 border-top">
              <h3 class="section-subtitle">Skills & Expertise</h3>
              <div class="form-group mb-0">
                <label class="form-label">Skills (comma separated)</label>
                <div class="skills-tag-container" *ngIf="!isEditing">
                  <span class="skill-tag" *ngFor="let skill of parseSkills(profile.skills)">{{ skill }}</span>
                  <span class="text-muted" *ngIf="!profile.skills || profile.skills.length === 0">No skills added yet</span>
                </div>
                <input type="text" class="form-control" name="skills" [ngModel]="getSkillsString(tempProfile.skills)" (ngModelChange)="setSkillsString($event)" placeholder="e.g. HTML, CSS, JavaScript" *ngIf="isEditing">
              </div>
            </div>

            <!-- Form Actions -->
            <div class="form-actions mt-5 pt-4" *ngIf="isEditing">
              <button type="button" class="btn-cancel" (click)="toggleEdit()">Cancel</button>
              <button type="submit" class="btn-primary" [disabled]="saving || !profileForm.valid">
                {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div *ngIf="loading" class="loading-state text-center py-5 mt-5">
      <div class="spinner"></div>
      <p>Loading your profile...</p>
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
    .profile-header { display: flex; justify-content: space-between; align-items: flex-end; }
    
    .profile-container { display: grid; grid-template-columns: 280px 1fr; gap: 0; padding: 0; overflow: hidden; border-radius: 16px; background: white; border: 1px solid var(--border-color); box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
    @media (max-width: 800px) { .profile-container { grid-template-columns: 1fr; } }

    .profile-sidebar { background: var(--bg-primary); padding: 4rem 2rem; display: flex; flex-direction: column; align-items: center; border-right: 1px solid var(--border-color); text-align: center; }
    .avatar-circle { width: 110px; height: 110px; border-radius: 50%; background: var(--accent-primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 3.5rem; font-weight: 700; margin-bottom: 1.5rem; border: 4px solid white; box-shadow: var(--shadow-md); }
    .profile-name { font-size: 1.5rem; font-weight: 700; margin-bottom: 0.25rem; color: var(--text-primary); }
    .profile-email { font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1.5rem; word-break: break-all; }
    .profile-badge { padding: 0.4rem 1rem; border-radius: 99px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; background: var(--accent-light); color: var(--accent-primary); }

    .profile-content { padding: 3rem; background: white; }
    @media (max-width: 600px) { .profile-content { padding: 2rem 1.5rem; } }

    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
    @media (max-width: 1000px) { .form-grid { grid-template-columns: 1fr; gap: 2.5rem; } }

    .section-subtitle { font-size: 1.2rem; font-weight: 700; color: var(--accent-primary); margin-bottom: 2rem; padding-bottom: 0.75rem; border-bottom: 2px solid var(--accent-light); }
    
    .view-value { padding: 0.5rem 0; font-size: 1.05rem; color: var(--text-primary); border-bottom: 1px solid var(--bg-tertiary); min-height: 42px; font-weight: 600; }
    
    .skills-tag-container { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 0.75rem; }
    .skill-tag { background: var(--accent-light); color: var(--accent-primary); border: 1px solid rgba(37, 99, 235, 0.1); padding: 0.4rem 1rem; border-radius: 8px; font-size: 0.9rem; font-weight: 600; }

    .form-row { display: flex; gap: 1.5rem; }
    .half { flex: 1; }
    .form-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color); }
    
    .btn-cancel { background: white; color: var(--text-secondary); border: 1px solid var(--border-color); padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
    .btn-cancel:hover { background: var(--bg-tertiary); color: var(--text-primary); }

    .mb-4 { margin-bottom: 1.5rem; }
    .mb-5 { margin-bottom: 2.5rem; }
    .mt-5 { margin-top: 3rem; }
    .pt-4 { padding-top: 1.5rem; }
    .border-top { border-top: 1px solid var(--border-color); }

    .message { padding: 1rem 1.5rem; border-radius: 12px; margin-bottom: 2rem; font-size: 0.95rem; display: flex; align-items: center; }
    .success { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
    .error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }

    .text-xs { font-size: 0.75rem; }

    .loading-state { color: var(--text-muted); }
    .spinner { width: 44px; height: 44px; border: 3px solid var(--border-color); border-radius: 50%; border-top-color: var(--accent-primary); animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class StudentProfileComponent implements OnInit {
  profile: any = {};
  tempProfile: any = {};
  loading = true;
  saving = false;
  isEditing = false;
  successMsg = '';
  errorMsg = '';

  constructor(
    public studentService: StudentService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.studentService.getProfile().subscribe({
      next: (res) => {
        this.profile = { ...res };
        this.loading = false;
      },
      error: (err) => {
        this.errorMsg = 'Failed to load profile details';
        this.loading = false;
      }
    });
  }

  toggleEdit(): void {
    if (this.isEditing) {
      // Cancelled
      this.isEditing = false;
    } else {
      // Entering edit mode - create a copy
      this.tempProfile = JSON.parse(JSON.stringify(this.profile));
      this.isEditing = true;
    }
  }

  parseSkills(skills: any): string[] {
    if (!skills) return [];
    if (Array.isArray(skills)) return skills;
    return skills.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
  }

  getSkillsString(skills: any): string {
    const parsed = this.parseSkills(skills);
    return parsed.join(', ');
  }

  setSkillsString(value: string): void {
    this.tempProfile.skills = value; // Keep as string, controller/service will handle it or we can convert on save
  }

  onSave(): void {
    this.saving = true;
    this.errorMsg = '';
    
    // Convert skills to string if it was array initially, 
    // but the backend expects string based on Student.js model
    const dataToSave = { ...this.tempProfile };
    if (Array.isArray(dataToSave.skills)) {
      dataToSave.skills = dataToSave.skills.join(', ');
    }

    this.studentService.updateProfile(dataToSave).subscribe({
      next: (res) => {
        this.saving = false;
        this.isEditing = false;
        this.profile = { ...this.profile, ...res }; // Merge updates
        this.successMsg = 'Profile updated successfully!';
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err.error?.message || 'Failed to update profile';
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
