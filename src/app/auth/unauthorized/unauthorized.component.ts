import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  template: `
    <div class="unauthorized-container">
      <div class="unauthorized-card">
        <mat-icon class="error-icon">lock</mat-icon>
        <h1>Access Denied</h1>
        <p>You don't have permission to access this page.</p>
        <p class="details">Your current role does not allow access to this resource.</p>
        
        <div class="actions">
          <button mat-raised-button color="primary" (click)="goBack()">
            Go Back
          </button>
          <button mat-stroked-button (click)="goHome()">
            Go to Customers
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .unauthorized-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: #f5f5f5;
      padding: 20px;
    }

    .unauthorized-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      padding: 60px 40px;
      text-align: center;
      max-width: 400px;
    }

    .error-icon {
      font-size: 80px;
      width: 80px;
      height: 80px;
      color: #f44336;
      margin-bottom: 20px;
    }

    h1 {
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0 0 12px 0;
    }

    p {
      font-size: 14px;
      color: #666;
      margin: 0 0 8px 0;

      &.details {
        font-size: 12px;
        color: #999;
        margin-bottom: 30px;
      }
    }

    .actions {
      display: flex;
      gap: 12px;
      flex-direction: column;
    }

    button {
      padding: 10px 20px;
    }
  `]
})
export class UnauthorizedComponent {
  constructor(private router: Router) {}

  goBack() {
    window.history.back();
  }

  goHome() {
    this.router.navigate(['/customers']);
  }
}
