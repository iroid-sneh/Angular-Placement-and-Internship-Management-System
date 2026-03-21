import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar" *ngIf="authService.isLoggedIn()">
      <div class="navbar-brand">
        <a [routerLink]="getDashboardLink()">Placement Management System</a>
      </div>
      <ul class="navbar-nav">
        <ng-container *ngIf="authService.getRole() === 'admin'">
          <li><a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a></li>
          <li><a routerLink="/admin/students" routerLinkActive="active">Students</a></li>
          <li><a routerLink="/admin/companies" routerLinkActive="active">Companies</a></li>
          <li><a routerLink="/admin/jobs" routerLinkActive="active">Jobs</a></li>
          <li><a routerLink="/admin/applications" routerLinkActive="active">Applications</a></li>
        </ng-container>
        <ng-container *ngIf="authService.getRole() === 'student'">
          <li><a routerLink="/student" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a></li>
          <li><a routerLink="/student/jobs" routerLinkActive="active">Browse Jobs</a></li>
        </ng-container>
        <ng-container *ngIf="authService.getRole() === 'company'">
          <li><a routerLink="/company" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a></li>
          <li><a routerLink="/company/jobs" routerLinkActive="active">Manage Jobs</a></li>
        </ng-container>
        <li class="nav-right">
          <span class="user-email">{{ authService.getUser()?.email }}</span>
          <span class="role-badge">{{ authService.getRole() }}</span>
          <button class="btn-logout" (click)="authService.logout()">Logout</button>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .navbar {
      background-color: #2c3e50;
      padding: 0 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 60px;
    }
    .navbar-brand a {
      color: #ecf0f1;
      font-size: 18px;
      font-weight: bold;
      text-decoration: none;
    }
    .navbar-nav {
      list-style: none;
      display: flex;
      align-items: center;
      gap: 5px;
      margin: 0;
      padding: 0;
    }
    .navbar-nav li a {
      color: #bdc3c7;
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 4px;
      transition: background-color 0.3s;
    }
    .navbar-nav li a:hover, .navbar-nav li a.active {
      background-color: #34495e;
      color: #ecf0f1;
    }
    .nav-right {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-left: 20px;
      padding-left: 20px;
      border-left: 1px solid #4a6278;
    }
    .user-email { color: #bdc3c7; font-size: 13px; }
    .role-badge {
      background: #3498db; color: #fff; padding: 2px 10px;
      border-radius: 10px; font-size: 11px; text-transform: uppercase; font-weight: 600;
    }
    .btn-logout {
      background: #e74c3c; color: #fff; border: none; padding: 6px 14px;
      border-radius: 4px; cursor: pointer; font-size: 13px;
    }
    .btn-logout:hover { background: #c0392b; }
  `]
})
export class NavbarComponent {
  constructor(public authService: AuthService) {}

  getDashboardLink(): string {
    const role = this.authService.getRole();
    if (role === 'admin') return '/admin';
    if (role === 'student') return '/student';
    if (role === 'company') return '/company';
    return '/login';
  }
}
