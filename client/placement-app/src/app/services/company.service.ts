import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse } from './auth.service';

export interface Company {
  _id?: string;
  name: string;
  hrName: string;
  email: string;
  location: string;
  phone: string;
}

export interface CompanyApplicant {
  _id: string;
  status: string;
  interviewDate?: string | null;
  createdAt: string;
  student?: {
    id: string;
    name: string;
    email: string;
    enrollmentNumber?: string;
    department?: string;
    yearOrSemester?: string;
    phone?: string;
    cgpa?: number | null;
    backlogs?: number | null;
    skills?: string | string[];
    resumeUrl?: string;
  } | null;
  job?: {
    id: string;
    title: string;
    type: string;
    packageOrStipend?: string;
    eligibility?: string;
    lastDate?: string;
    status?: string;
  } | null;
  company?: {
    id: string;
    name: string;
    email?: string;
    location?: string;
    hrName?: string;
    phone?: string;
  } | null;
}

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private apiUrl = 'http://localhost:5000/api/company';

  constructor(private http: HttpClient) {}

  getProfile(): Observable<Company> {
    return this.http.get<ApiResponse<Company>>(`${this.apiUrl}/profile`).pipe(map(res => res.data));
  }

  updateProfile(data: Partial<Company>): Observable<Company> {
    return this.http.put<ApiResponse<Company>>(`${this.apiUrl}/profile`, data).pipe(map(res => res.data));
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

  getApplicants(): Observable<CompanyApplicant[]> {
    return this.http.get<ApiResponse<CompanyApplicant[]>>(`${this.apiUrl}/applicants`).pipe(map(res => res.data));
  }

  updateApplicantStatus(id: string, statusData: any): Observable<any> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/applicants/${id}/status`, statusData).pipe(map(res => res.data));
  }
}
