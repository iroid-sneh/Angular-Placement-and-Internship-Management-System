import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AdminNavbarComponent } from '../shared/admin-navbar.component';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent, RouterLink],
  styleUrls: ['./reports.component.css'],
  templateUrl: './reports.component.html',
})
export class ReportsComponent implements OnInit {
  summary = { totalStudents: 0, totalCompanies: 0, totalJobs: 0, totalApplications: 0, selectedCount: 0, openJobs: 0 };
  students: any[] = [];
  companies: any[] = [];
  jobs: any[] = [];
  applications: any[] = [];

  loading = true;
  errorMsg = '';
  activeTab: 'students' | 'companies' | 'jobs' | 'applications' = 'students';

  studentFilter = '';
  companyFilter = '';
  jobFilter = '';
  applicationFilter = '';

  showFilter = false;
  activeFilters = {
    // Student filters
    department: '',
    year: '',
    cgpaRange: '',
    skills: '',
    // Company filters
    location: '',
    // Job filters
    jobType: '',
    jobStatus: '',
    // Application filters
    appStatus: ''
  };

  departments: string[] = [];
  years: string[] = [];
  locations: string[] = [];
  jobTypes: string[] = [];
  jobStatuses: string[] = [];
  appStatuses: string[] = [];

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading = true;
    let pending = 4;
    const done = () => { if (--pending === 0) this.extractFilterOptions(); };

    this.adminService.getReportSummary().subscribe({
      next: (res: any) => {
        this.summary = res || this.summary;
      },
      error: () => { this.errorMsg = 'Failed to load summary metrics.'; }
    });

    this.adminService.getStudents().subscribe({
      next: (res: any[]) => { this.students = res || []; done(); },
      error: () => { done(); }
    });

    this.adminService.getCompanies().subscribe({
      next: (res: any[]) => { this.companies = res || []; done(); },
      error: () => { done(); }
    });

    this.adminService.getJobs().subscribe({
      next: (res: any[]) => { this.jobs = res || []; done(); },
      error: () => { done(); }
    });

    this.adminService.getApplications().subscribe({
      next: (res: any[]) => { this.applications = res || []; done(); },
      error: () => { done(); }
    });
  }

  extractFilterOptions(): void {
    // Students
    this.departments = [...new Set(this.students.map(s => s.department).filter(Boolean))].sort();
    this.years = [...new Set(this.students.map(s => s.year).filter(Boolean))].sort();

    // Companies
    this.locations = [...new Set(this.companies.map(c => c.location).filter(Boolean))].sort();

    // Jobs
    this.jobTypes = [...new Set(this.jobs.map(j => j.type).filter(Boolean))].sort();
    this.jobStatuses = [...new Set(this.jobs.map(j => j.status).filter(Boolean))].sort();

    // Applications
    this.appStatuses = [...new Set(this.applications.map(a => a.status).filter(Boolean))].sort();

    this.loading = false;
  }

  toggleFilter(): void {
    this.showFilter = !this.showFilter;
  }

  resetFilters(): void {
    this.activeFilters = {
      department: '', year: '', cgpaRange: '', skills: '',
      location: '', jobType: '', jobStatus: '', appStatus: ''
    };
    this.studentFilter = '';
    this.companyFilter = '';
    this.jobFilter = '';
    this.applicationFilter = '';
  }

  parseSkills(skills: any): string[] {
    if (!skills) return [];
    if (Array.isArray(skills)) return skills.filter(Boolean);
    return String(skills).split(',').map(s => s.trim()).filter(Boolean);
  }

  getCgpaBadge(cgpa: any): string {
    const num = parseFloat(cgpa);
    if (isNaN(num)) return 'badge-gray';
    if (num >= 9.0) return 'badge badge-green';
    if (num >= 7.0) return 'badge badge-blue';
    if (num >= 5.0) return 'badge badge-orange';
    return 'badge badge-red';
  }

  setTab(tab: 'students' | 'companies' | 'jobs' | 'applications'): void {
    this.activeTab = tab;
  }

  get placementRate(): string {
    if (!this.summary.totalApplications) return '0%';
    return ((this.summary.selectedCount / this.summary.totalApplications) * 100).toFixed(1) + '%';
  }

  get filteredStudents(): any[] {
    const q = this.studentFilter.toLowerCase();

    return this.students.filter(s => {
      // Basic search
      const matchesSearch = !q ||
        s.name?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      // Advanced filters
      if (this.activeFilters.department && s.department !== this.activeFilters.department) return false;
      if (this.activeFilters.year && s.year !== this.activeFilters.year) return false;

      if (this.activeFilters.cgpaRange) {
        const cgpa = parseFloat(s.cgpa);
        if (isNaN(cgpa)) return false;
        if (this.activeFilters.cgpaRange === '9+' && cgpa < 9.0) return false;
        if (this.activeFilters.cgpaRange === '7-9' && (cgpa < 7.0 || cgpa >= 9.0)) return false;
        if (this.activeFilters.cgpaRange === '5-7' && (cgpa < 5.0 || cgpa >= 7.0)) return false;
        if (this.activeFilters.cgpaRange === '1-5' && cgpa >= 5.0) return false;
      }

      if (this.activeFilters.skills) {
        const filterSkills = this.activeFilters.skills.toLowerCase().split(',').map(ss => ss.trim());
        const studentSkills = this.parseSkills(s.skills).map(ss => ss.toLowerCase());
        if (!filterSkills.some(fs => studentSkills.some(ss => ss.includes(fs)))) return false;
      }

      return true;
    });
  }

  get filteredCompanies(): any[] {
    const q = this.companyFilter.toLowerCase();
    return this.companies.filter(c => {
      const matchesSearch = !q ||
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      // Advanced filters
      if (this.activeFilters.location && c.location !== this.activeFilters.location) return false;

      return true;
    });
  }

  get filteredJobs(): any[] {
    const q = this.jobFilter.toLowerCase();
    return this.jobs.filter(j => {
      const matchesSearch = !q ||
        j.title?.toLowerCase().includes(q) ||
        j.companyId?.name?.toLowerCase().includes(q) ||
        j.type?.toLowerCase().includes(q) ||
        j.status?.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      // Advanced filters
      if (this.activeFilters.jobType && j.type !== this.activeFilters.jobType) return false;
      if (this.activeFilters.jobStatus && j.status !== this.activeFilters.jobStatus) return false;

      return true;
    });
  }

  get filteredApplications(): any[] {
    const q = this.applicationFilter.toLowerCase();
    return this.applications.filter(a => {
      const matchesSearch = !q ||
        a.studentName?.toLowerCase().includes(q) ||
        a.jobTitle?.toLowerCase().includes(q) ||
        a.companyName?.toLowerCase().includes(q) ||
        a.status?.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      // Advanced filters
      if (this.activeFilters.appStatus && a.status !== this.activeFilters.appStatus) return false;

      return true;
    });
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'selected': return 'badge badge-green';
      case 'accepted': return 'badge badge-green';
      case 'rejected': return 'badge badge-red';
      case 'interview scheduled': return 'badge badge-blue';
      case 'interview': return 'badge badge-blue';
      case 'applied': return 'badge badge-gray';
      case 'shortlisted': return 'badge badge-purple';
      case 'pending': return 'badge badge-orange';
      case 'open': return 'badge badge-green';
      case 'closed': return 'badge badge-red';
      default: return 'badge badge-gray';
    }
  }

  exportCSV(): void {
    let csv = '';
    let filename = '';

    if (this.activeTab === 'students') {
      filename = 'students_report.csv';
      csv = 'Name,Email,Department,Year,CGPA,Skills\n';
      csv += this.filteredStudents.map(s =>
        `"${s.name || ''}","${s.email || ''}","${s.department || ''}","${s.year || ''}","${s.cgpa ?? ''}","${this.parseSkills(s.skills).join(', ')}"`
      ).join('\n');
    } else if (this.activeTab === 'companies') {
      filename = 'companies_report.csv';
      csv = 'Company Name,HR Name,Email,Phone,Location\n';
      csv += this.filteredCompanies.map(c =>
        `"${c.name || ''}","${c.hrName || ''}","${c.email || ''}","${c.phone || ''}","${c.location || ''}"`
      ).join('\n');
    } else if (this.activeTab === 'jobs') {
      filename = 'jobs_report.csv';
      csv = 'Title,Company,Type,Package/Stipend,Status,Last Date\n';
      csv += this.filteredJobs.map(j =>
        `"${j.title || ''}","${j.companyId?.name || ''}","${j.type || ''}","${j.packageOrStipend || ''}","${j.status || ''}","${j.lastDate ? new Date(j.lastDate).toLocaleDateString() : ''}"`
      ).join('\n');
    } else {
      filename = 'applications_report.csv';
      csv = 'Student,Email,Job,Company,Status,Applied Date\n';
      csv += this.filteredApplications.map(a =>
        `"${a.studentName || ''}","${a.studentEmail || ''}","${a.jobTitle || ''}","${a.companyName || ''}","${a.status || ''}","${a.appliedAt ? new Date(a.appliedAt).toLocaleDateString() : ''}"`
      ).join('\n');
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
