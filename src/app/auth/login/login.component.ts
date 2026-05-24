import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatSelectModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  email: string = '';
  password: string = '';
  role: UserRole = 'user';
  isLoading: boolean = false;
  returnUrl: string = '';
  roles: UserRole[] = ['admin', 'manager', 'user'];

  // Demo credentials
  demoCredentials = [
    { email: 'admin@demo.com', password: 'admin123', role: 'admin' as UserRole },
    { email: 'manager@demo.com', password: 'manager123', role: 'manager' as UserRole },
    { email: 'user@demo.com', password: 'user123', role: 'user' as UserRole }
  ];

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/customers';

    // Auto-logout on component init if user tries to access login while already authenticated
    if (this.authService.isAuthenticated()) {
      this.router.navigate([this.returnUrl]);
    }
  }

  onLogin() {
    if (!this.email || !this.password) {
      this.snackBar.open('⚠ Please enter email and password', 'Close', {
        duration: 5000,
        panelClass: ['warning-snackbar']
      });
      return;
    }

    this.isLoading = true;
    this.authService.login({ email: this.email, password: this.password, role: this.role })
      .subscribe({
        next: (response) => {
          this.snackBar.open(`✓ Welcome ${response.user.name}!`, 'Close', {
            duration: 5000,
            panelClass: ['success-snackbar']
          });
          this.router.navigate([this.returnUrl]);
        },
        error: (error) => {
          this.isLoading = false;
          this.snackBar.open('✗ Login failed', 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }

  useDemoCredentials(demo: { email: string; password: string; role: UserRole }) {
    this.email = demo.email;
    this.password = demo.password;
    this.role = demo.role;
  }
}
