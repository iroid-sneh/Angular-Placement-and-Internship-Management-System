import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Application {
  _id?: string;
  studentId: any;
  jobId: any;
  status?: string;
  appliedDate?: Date;
}

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private apiUrl = 'http://localhost:5000/api/applications';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Application[]> {
    return this.http.get<Application[]>(this.apiUrl);
  }

  create(application: { studentId: string; jobId: string }): Observable<Application> {
    return this.http.post<Application>(this.apiUrl, application);
  }

  updateStatus(id: string, status: string): Observable<Application> {
    return this.http.put<Application>(`${this.apiUrl}/${id}`, { status });
  }
}
