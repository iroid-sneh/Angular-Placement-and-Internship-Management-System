import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { AdminLoginComponent } from './components/admin-login/admin-login.component';
import { ForgotPasswordComponent } from './components/forgot-password/forgot-password.component';

// Admin components
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { StudentsComponent } from './components/students/students.component';
import { CompaniesComponent } from './components/companies/companies.component';
import { JobsComponent } from './components/jobs/jobs.component';
import { ApplicationsComponent } from './components/applications/applications.component';
import { InterviewsComponent } from './components/interviews/interviews.component';
import { ReportsComponent } from './components/reports/reports.component';

// Student components
import { StudentDashboardComponent } from './components/student-dashboard/student-dashboard.component';
import { StudentProfileComponent } from './components/student-profile/student-profile.component';
import { StudentResumeComponent } from './components/student-resume/student-resume.component';
import { StudentJobsComponent } from './components/student-jobs/student-jobs.component';
import { JobDetailsComponent } from './components/job-details/job-details.component';
import { StudentApplicationsComponent } from './components/student-applications/student-applications.component';

// Company components
import { CompanyDashboardComponent } from './components/company-dashboard/company-dashboard.component';
import { CompanyJobsComponent } from './components/company-jobs/company-jobs.component';
import { CompanyApplicantsComponent } from './components/company-applicants/company-applicants.component';
import { CompanyProfileComponent } from './components/company-profile/company-profile.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'admin/login', component: AdminLoginComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },

  // Admin routes
  { path: 'admin', component: AdminDashboardComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/students', component: StudentsComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/companies', component: CompaniesComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/jobs', component: JobsComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/applications', component: ApplicationsComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/interviews', component: InterviewsComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/reports', component: ReportsComponent, canActivate: [authGuard], data: { roles: ['admin'] } },

  // Student routes
  { path: 'student', component: StudentDashboardComponent, canActivate: [authGuard], data: { roles: ['student'] } },
  { path: 'student/dashboard', component: StudentDashboardComponent, canActivate: [authGuard], data: { roles: ['student'] } },
  { path: 'student/profile', component: StudentProfileComponent, canActivate: [authGuard], data: { roles: ['student'] } },
  { path: 'student/resume', component: StudentResumeComponent, canActivate: [authGuard], data: { roles: ['student'] } },
  { path: 'student/jobs', component: StudentJobsComponent, canActivate: [authGuard], data: { roles: ['student'] } },
  { path: 'student/jobs/:id', component: JobDetailsComponent, canActivate: [authGuard], data: { roles: ['student'] } },
  { path: 'student/applications', component: StudentApplicationsComponent, canActivate: [authGuard], data: { roles: ['student'] } },

  // Company routes
  { path: 'company', component: CompanyDashboardComponent, canActivate: [authGuard], data: { roles: ['company'] } },
  { path: 'company/dashboard', component: CompanyDashboardComponent, canActivate: [authGuard], data: { roles: ['company'] } },
  { path: 'company/company-jobs', component: CompanyJobsComponent, canActivate: [authGuard], data: { roles: ['company'] } },
  { path: 'company/applicants', component: CompanyApplicantsComponent, canActivate: [authGuard], data: { roles: ['company'] } },
  { path: 'company/profile', component: CompanyProfileComponent, canActivate: [authGuard], data: { roles: ['company'] } },

  { path: '**', redirectTo: '/login' },
];
