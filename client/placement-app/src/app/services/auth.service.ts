import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, map } from 'rxjs';
import { Router } from '@angular/router';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'student' | 'company';
  isActive: boolean;
  profileId?: string;
}

export interface AuthData {
  token: string;
  user: AuthUser;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface RegisterData {
  email: string;
  password: string;
  role: string;
  name?: string;
  enrollmentNumber?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:5000/api/auth';
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    const stored = localStorage.getItem('user');
    if (stored) {
      this.currentUserSubject.next(JSON.parse(stored));
    }
  }

  login(email: string, password: string): Observable<AuthData> {
    return this.http.post<ApiResponse<AuthData>>(`${this.apiUrl}/login`, { email, password }).pipe(
      map(res => res.data),
      tap(data => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        this.currentUserSubject.next(data.user);
      })
    );
  }

  register(data: RegisterData): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/register`, data);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/forgot-password`, { email });
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/verify-otp`, { email, otp });
  }

  resetPassword(data: any): Observable<any> {
    return this.http.post<ApiResponse<any>>(`${this.apiUrl}/reset-password`, data);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): string | null {
    return this.getUser()?.role || null;
  }

  updateCurrentUser(patch: Partial<AuthUser>): void {
    const currentUser = this.getUser();
    if (!currentUser) {
      return;
    }

    const updatedUser = { ...currentUser, ...patch };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    this.currentUserSubject.next(updatedUser);
  }
}
