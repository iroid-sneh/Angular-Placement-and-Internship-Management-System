import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse } from './auth.service';

export interface StudentProfile {
  _id?: string;
  userId?: any;
  fullName?: string;
  email?: string;
  enrollmentNumber: string;
  department: string;
  yearOrSemester: string;
  phone: string;
  cgpa: number;
  backlogs: number;
  skills: string | string[];
  resumeUrl: string;
}

@Injectable({ providedIn: 'root' })
export class StudentService {
  private apiUrl = 'http://localhost:5000/api/student';

  constructor(private http: HttpClient) {}

  getProfile(): Observable<StudentProfile> {
    return this.http.get<ApiResponse<StudentProfile>>(`${this.apiUrl}/profile`).pipe(map(res => res.data));
  }

  updateProfile(data: Partial<StudentProfile>): Observable<StudentProfile> {
    return this.http.put<ApiResponse<StudentProfile>>(`${this.apiUrl}/profile`, data).pipe(map(res => res.data));
  }

  uploadResume(formData: FormData): Observable<StudentProfile> {
    return this.http.post<ApiResponse<StudentProfile>>(`${this.apiUrl}/resume`, formData).pipe(map(res => res.data));
  }

  deleteResume(): Observable<StudentProfile> {
    return this.http.delete<ApiResponse<StudentProfile>>(`${this.apiUrl}/resume`).pipe(map(res => res.data));
  }

  browseJobs(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/jobs`).pipe(map(res => res.data));
  }

  applyToJob(jobId: string): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/apply/${jobId}`, {}).pipe(map(res => res.data));
  }

  getMyApplications(): Observable<any[]> {
    return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/applications`).pipe(map(res => res.data));
  }
}
