import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private apiUrl = 'http://localhost:5000/api/admin';

  constructor(private http: HttpClient) {}

  getStudents(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/students`).pipe(map(res => res.data));
  }

  deleteStudent(id: string): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/students/${id}`);
  }

  getCompanies(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/companies`).pipe(map(res => res.data));
  }

  createCompany(data: any): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/companies`, data).pipe(map(res => res.data));
  }

  updateCompany(id: string, data: any): Observable<any> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/companies/${id}`, data).pipe(map(res => res.data));
  }

  deleteCompany(id: string): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/companies/${id}`);
  }

  getJobs(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/jobs`).pipe(map(res => res.data));
  }

  createJob(data: any): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/jobs`, data).pipe(map(res => res.data));
  }

  updateJob(id: string, data: any): Observable<any> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/jobs/${id}`, data).pipe(map(res => res.data));
  }

  deleteJob(id: string): Observable<any> {
    return this.http.delete<ApiResponse<any>>(`${this.apiUrl}/jobs/${id}`);
  }

  getApplications(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/applications`).pipe(map(res => res.data));
  }

  updateApplicationStatus(id: string, statusData: { status: string; interviewDate?: string }): Observable<any> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/applications/${id}/status`, statusData).pipe(map(res => res.data));
  }

  getReportSummary(): Observable<any> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/reports/summary`).pipe(map(res => res.data));
  }
}
