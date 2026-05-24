import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, LoginRequest, LoginResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(this.getUserFromStorage());
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(this.isUserLoggedIn());
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor() {}

  /**
   * Check if running in browser environment
   */
  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  /**
   * Perform login with email, password, and role
   */
  login(credentials: LoginRequest): Observable<LoginResponse> {
    // Simulate API call with mock data
    return new Observable(observer => {
      setTimeout(() => {
        // Mock authentication - in production, this would call a real API
        const mockUser: User = {
          id: '1',
          email: credentials.email,
          name: credentials.email.split('@')[0].toUpperCase(),
          role: credentials.role
        };

        const mockToken = this.generateMockToken(mockUser);
        const response: LoginResponse = {
          token: mockToken,
          user: mockUser
        };

        // Store token and user only if in browser
        if (this.isBrowser()) {
          localStorage.setItem('auth_token', mockToken);
          localStorage.setItem('current_user', JSON.stringify(mockUser));
        }

        this.currentUserSubject.next(mockUser);
        this.isAuthenticatedSubject.next(true);

        observer.next(response);
        observer.complete();
      }, 500);
    });
  }

  /**
   * Logout the current user
   */
  logout(): void {
    if (this.isBrowser()) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('current_user');
    }
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  /**
   * Get the current user
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    if (!this.isBrowser()) {
      return false;
    }
    return !!localStorage.getItem('auth_token');
  }

  /**
   * Get auth token
   */
  getToken(): string | null {
    if (!this.isBrowser()) {
      return null;
    }
    return localStorage.getItem('auth_token');
  }

  /**
   * Check if user has a specific role
   */
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }

  /**
   * Retrieve user from localStorage
   */
  private getUserFromStorage(): User | null {
    if (!this.isBrowser()) {
      return null;
    }
    const userStr = localStorage.getItem('current_user');
    return userStr ? JSON.parse(userStr) : null;
  }

  /**
   * Check if user is logged in (persisted session)
   */
  private isUserLoggedIn(): boolean {
    if (!this.isBrowser()) {
      return false;
    }
    return !!localStorage.getItem('auth_token') && !!localStorage.getItem('current_user');
  }

  /**
   * Generate mock JWT token (for demonstration)
   */
  private generateMockToken(user: User): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ ...user, iat: Date.now() }));
    const signature = btoa('mock-signature');
    return `${header}.${payload}.${signature}`;
  }
}
