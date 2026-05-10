import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-md-4">
          <div class="card shadow-lg border-0 rounded-4">
            <div class="card-body p-5">
              <h2 class="text-center mb-4 fw-bold text-primary">TaskMaster</h2>
              <p class="text-center text-muted mb-4">Please login to your account</p>
              
              <form (ngSubmit)="onLogin()">
                <div class="mb-3">
                  <label class="form-label">Username</label>
                  <input type="text" class="form-control form-control-lg rounded-3" [(ngModel)]="username" name="username" required>
                </div>
                <div class="mb-4">
                  <label class="form-label">Password</label>
                  <input type="password" class="form-control form-control-lg rounded-3" [(ngModel)]="password" name="password" required>
                </div>
                
                @if (errorMessage()) {
                  <div class="alert alert-danger mb-3">{{ errorMessage() }}</div>
                }
                
                <button type="submit" class="btn btn-primary btn-lg w-100 rounded-3" [disabled]="loading()">
                  @if (loading()) {
                    <span class="spinner-border spinner-border-sm me-2"></span>
                  }
                  Login
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  username = '';
  password = '';
  loading = signal(false);
  errorMessage = signal('');

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    this.loading.set(true);
    this.errorMessage.set('');
    this.authService.login({ username: this.username, password: this.password }).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err: any) => {
        this.errorMessage.set(err.error || 'Login failed');
        this.loading.set(false);
      }
    });
  }
}
