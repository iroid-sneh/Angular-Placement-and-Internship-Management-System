import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { StudentDashboardComponent } from './components/student-dashboard/student-dashboard.component';
import { CompanyDashboardComponent } from './components/company-dashboard/company-dashboard.component';
import { StudentsComponent } from './components/students/students.component';
import { CompaniesComponent } from './components/companies/companies.component';
import { JobsComponent } from './components/jobs/jobs.component';
import { ApplicationsComponent } from './components/applications/applications.component';
import { StudentJobsComponent } from './components/student-jobs/student-jobs.component';
import { CompanyJobsComponent } from './components/company-jobs/company-jobs.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Admin routes
  { path: 'admin', component: AdminDashboardComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/students', component: StudentsComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/companies', component: CompaniesComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/jobs', component: JobsComponent, canActivate: [authGuard], data: { roles: ['admin'] } },
  { path: 'admin/applications', component: ApplicationsComponent, canActivate: [authGuard], data: { roles: ['admin'] } },

  // Student routes
  { path: 'student', component: StudentDashboardComponent, canActivate: [authGuard], data: { roles: ['student'] } },
  { path: 'student/jobs', component: StudentJobsComponent, canActivate: [authGuard], data: { roles: ['student'] } },

  // Company routes
  { path: 'company', component: CompanyDashboardComponent, canActivate: [authGuard], data: { roles: ['company'] } },
  { path: 'company/jobs', component: CompanyJobsComponent, canActivate: [authGuard], data: { roles: ['company'] } },

  { path: '**', redirectTo: '/login' },
];
