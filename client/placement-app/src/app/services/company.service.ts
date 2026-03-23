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

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private apiUrl = 'http://localhost:5000/api/company';

  constructor(private http: HttpClient) {}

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

  getApplicants(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/applicants`).pipe(map(res => res.data));
  }

  updateApplicantStatus(id: string, statusData: any): Observable<any> {
    return this.http.put<ApiResponse<any>>(`${this.apiUrl}/applicants/${id}/status`, statusData).pipe(map(res => res.data));
  }
}
