import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentService, Student } from '../../services/student.service';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h2>Student Management</h2>

      <div class="message success" *ngIf="successMsg">{{ successMsg }}</div>
      <div class="message error" *ngIf="errorMsg">{{ errorMsg }}</div>

      <div class="form-section">
        <h3>{{ editMode ? 'Edit Student' : 'Add Student' }}</h3>
        <form (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-group">
              <label>Name *</label>
              <input type="text" [(ngModel)]="student.name" name="name" required (input)="student.name = sanitizeText(student.name)" maxlength="100">
            </div>
            <div class="form-group">
              <label>Email *</label>
              <input type="email" [(ngModel)]="student.email" name="email" required pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}">
            </div>
            <div class="form-group">
              <label>Department *</label>
              <input type="text" [(ngModel)]="student.department" name="department" required (input)="student.department = sanitizeText(student.department)" maxlength="100">
            </div>
            <div class="form-group">
              <label>Year *</label>
              <input type="number" [(ngModel)]="student.year" name="year" required min="1" max="4" (keypress)="allowOnlyIntegers($event)">
            </div>
            <div class="form-group">
              <label>CGPA *</label>
              <input type="number" [(ngModel)]="student.cgpa" name="cgpa" required min="0" max="10" step="0.01" (keypress)="allowOnlyNumbers($event)">
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">{{ editMode ? 'Update' : 'Add' }} Student</button>
            <button type="button" class="btn btn-secondary" *ngIf="editMode" (click)="cancelEdit()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="table-section">
        <h3>Student List</h3>
        <table *ngIf="students.length > 0">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Year</th>
              <th>CGPA</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let s of students">
              <td>{{ s.name }}</td>
              <td>{{ s.email }}</td>
              <td>{{ s.department }}</td>
              <td>{{ s.year }}</td>
              <td>{{ s.cgpa }}</td>
              <td>
                <button class="btn btn-sm btn-edit" (click)="onEdit(s)">Edit</button>
                <button class="btn btn-sm btn-delete" (click)="onDelete(s._id!)">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
        <p *ngIf="students.length === 0">No students found.</p>
      </div>
    </div>
  `,
  styles: [`
    .container { padding: 20px; }
    h2 { color: #2c3e50; margin-bottom: 20px; }
    h3 { color: #34495e; margin-bottom: 15px; }
    .message { padding: 10px 15px; border-radius: 4px; margin-bottom: 15px; }
    .success { background: #d4edda; color: #155724; }
    .error { background: #f8d7da; color: #721c24; }
    .form-section { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 8px; margin-bottom: 20px; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
    .form-group { display: flex; flex-direction: column; }
    .form-group label { font-weight: bold; margin-bottom: 5px; color: #555; }
    .form-group input { padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; }
    .form-actions { margin-top: 15px; display: flex; gap: 10px; }
    .btn { padding: 8px 20px; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; }
    .btn-primary { background: #3498db; color: #fff; }
    .btn-primary:hover { background: #2980b9; }
    .btn-secondary { background: #95a5a6; color: #fff; }
    .btn-secondary:hover { background: #7f8c8d; }
    .btn-sm { padding: 4px 12px; font-size: 12px; }
    .btn-edit { background: #f39c12; color: #fff; }
    .btn-edit:hover { background: #e67e22; }
    .btn-delete { background: #e74c3c; color: #fff; margin-left: 5px; }
    .btn-delete:hover { background: #c0392b; }
    .table-section { background: #fff; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid #eee; }
    th { background: #f8f9fa; font-weight: bold; color: #555; }
    tr:hover { background: #f5f5f5; }
  `]
})
export class StudentsComponent implements OnInit {
  students: Student[] = [];
  student: Student = { name: '', email: '', department: '', year: 1, cgpa: 0 };
  editMode = false;
  editId = '';
  successMsg = '';
  errorMsg = '';

  constructor(private studentService: StudentService) {}

  ngOnInit(): void {
    this.loadStudents();
  }

  loadStudents(): void {
    this.studentService.getAll().subscribe({
      next: (data) => this.students = data,
      error: (err) => this.showError('Failed to load students')
    });
  }

  onSubmit(): void {
    if (!this.student.name?.trim() || !this.student.email?.trim() || !this.student.department?.trim()) {
      this.showError('Please fill all required fields');
      return;
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(this.student.email)) {
      this.showError('Please enter a valid email address');
      return;
    }
    if (this.student.year < 1 || this.student.year > 4 || !Number.isInteger(this.student.year)) {
      this.showError('Year must be an integer between 1 and 4');
      return;
    }
    if (this.student.cgpa < 0 || this.student.cgpa > 10) {
      this.showError('CGPA must be between 0 and 10');
      return;
    }
    this.student.name = this.student.name.trim();
    this.student.email = this.student.email.trim().toLowerCase();
    this.student.department = this.student.department.trim();
    if (this.editMode) {
      this.studentService.update(this.editId, this.student).subscribe({
        next: () => { this.showSuccess('Student updated successfully'); this.resetForm(); this.loadStudents(); },
        error: (err) => this.showError(err.error?.message || 'Failed to update student')
      });
    } else {
      this.studentService.create(this.student).subscribe({
        next: () => { this.showSuccess('Student added successfully'); this.resetForm(); this.loadStudents(); },
        error: (err) => this.showError(err.error?.message || 'Failed to add student')
      });
    }
  }

  onEdit(s: Student): void {
    this.editMode = true;
    this.editId = s._id!;
    this.student = { name: s.name, email: s.email, department: s.department, year: s.year, cgpa: s.cgpa };
  }

  onDelete(id: string): void {
    if (confirm('Are you sure you want to delete this student?')) {
      this.studentService.delete(id).subscribe({
        next: () => { this.showSuccess('Student deleted successfully'); this.loadStudents(); },
        error: () => this.showError('Failed to delete student')
      });
    }
  }

  cancelEdit(): void {
    this.resetForm();
  }

  resetForm(): void {
    this.student = { name: '', email: '', department: '', year: 1, cgpa: 0 };
    this.editMode = false;
    this.editId = '';
  }

  showSuccess(msg: string): void {
    this.successMsg = msg;
    this.errorMsg = '';
    setTimeout(() => this.successMsg = '', 3000);
  }

  showError(msg: string): void {
    this.errorMsg = msg;
    this.successMsg = '';
    setTimeout(() => this.errorMsg = '', 3000);
  }

  allowOnlyIntegers(event: KeyboardEvent): void {
    const char = event.key;
    if (!/[0-9]/.test(char)) {
      event.preventDefault();
    }
  }

  allowOnlyNumbers(event: KeyboardEvent): void {
    const char = event.key;
    if (!/[0-9.]/.test(char)) {
      event.preventDefault();
    }
  }

  sanitizeText(value: string): string {
    return value.replace(/[<>]/g, '');
  }
}
