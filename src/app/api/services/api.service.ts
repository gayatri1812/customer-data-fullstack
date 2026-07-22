import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ApiResponse, CustomerDTO, CustomerQuery, CustomerStatsDTO, PaginatedResponse, ApiError } from '../models/api.model';
import { AuthService } from '../../auth/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // Update this to your actual backend API URL
  private readonly API_BASE_URL = 'http://localhost:8080/api';
  private readonly CUSTOMERS_ENDPOINT = '/customers';

  private apiErrorSubject = new BehaviorSubject<ApiError | null>(null);
  public apiError$ = this.apiErrorSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  /**
   * Get a page of customers. Paging, sorting and searching are all resolved by
   * the server, so the client only ever holds the rows it is currently showing.
   */
  getCustomers(query: CustomerQuery): Observable<ApiResponse<PaginatedResponse<CustomerDTO>>> {
    let params = new HttpParams()
      .set('page', query.page.toString())
      .set('pageSize', query.pageSize.toString());

    if (query.search) {
      params = params.set('search', query.search);
    }
    if (query.sortBy) {
      params = params.set('sortBy', query.sortBy);
    }
    if (query.sortDir) {
      params = params.set('sortDir', query.sortDir);
    }

    return this.http.get<ApiResponse<PaginatedResponse<CustomerDTO>>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}`,
      { params, headers: this.getHeaders() }
    ).pipe(
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Aggregate counts across the whole dataset (not just the current page).
   */
  getCustomerStats(): Observable<ApiResponse<CustomerStatsDTO>> {
    return this.http.get<ApiResponse<CustomerStatsDTO>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}/statistics/dashboard`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Get a single customer by ID
   */
  getCustomer(id: string): Observable<ApiResponse<CustomerDTO>> {
    return this.http.get<ApiResponse<CustomerDTO>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}/${id}`,
      { headers: this.getHeaders() }
    ).pipe(
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Create a new customer
   */
  createCustomer(customer: CustomerDTO): Observable<ApiResponse<CustomerDTO>> {
    return this.http.post<ApiResponse<CustomerDTO>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}`,
      customer,
      { headers: this.getHeaders() }
    ).pipe(
      tap(() => this.clearError()),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Update an existing customer
   */
  updateCustomer(id: string, customer: Partial<CustomerDTO>): Observable<ApiResponse<CustomerDTO>> {
    return this.http.put<ApiResponse<CustomerDTO>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}/${id}`,
      customer,
      { headers: this.getHeaders() }
    ).pipe(
      tap(() => this.clearError()),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Delete a customer
   */
  deleteCustomer(id: string): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}/${id}`,
      { headers: this.getHeaders() }
    ).pipe(
      tap(() => this.clearError()),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Bulk create customers
   */
  bulkCreateCustomers(customers: CustomerDTO[]): Observable<ApiResponse<CustomerDTO[]>> {
    return this.http.post<ApiResponse<CustomerDTO[]>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}/bulk/create`,
      { customers },
      { headers: this.getHeaders() }
    ).pipe(
      tap(() => this.clearError()),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Bulk delete customers
   */
  bulkDeleteCustomers(ids: string[]): Observable<ApiResponse<null>> {
    return this.http.post<ApiResponse<null>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}/bulk/delete`,
      { ids },
      { headers: this.getHeaders() }
    ).pipe(
      tap(() => this.clearError()),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Export customers to CSV
   */
  exportToCSV(): Observable<Blob> {
    return this.http.get(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}/export/csv`,
      { responseType: 'blob', headers: this.getHeaders() }
    ).pipe(
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Import customers from CSV
   */
  importFromCSV(file: File): Observable<ApiResponse<CustomerDTO[]>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<ApiResponse<CustomerDTO[]>>(
      `${this.API_BASE_URL}${this.CUSTOMERS_ENDPOINT}/import/csv`,
      formData,
      { headers: this.getAuthHeaders() } // No Content-Type header for FormData
    ).pipe(
      tap(() => this.clearError()),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Get common HTTP headers
   */
  private getHeaders() {
    const token = this.authService.getToken();
    const headers: any = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Get auth headers without Content-Type (for FormData)
   */
  private getAuthHeaders() {
    const token = this.authService.getToken();
    const headers: any = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse) {
    let apiError: ApiError = {
      status: error.status,
      message: error.error?.message || 'An error occurred',
      details: error.error?.details
    };

    // Handle specific error codes
    if (error.status === 401) {
      apiError.message = 'Unauthorized - Please login again';
      this.authService.logout();
    } else if (error.status === 403) {
      apiError.message = 'Forbidden - You do not have permission';
    } else if (error.status === 404) {
      apiError.message = 'Resource not found';
    } else if (error.status === 409) {
      apiError.message = 'Conflict - Customer already exists or ID is duplicate';
    } else if (error.status === 422) {
      apiError.message = 'Validation error';
    } else if (error.status === 500) {
      apiError.message = 'Server error - Please try again later';
    } else if (error.status === 0) {
      apiError.message = 'Network error - Unable to connect to server';
    }

    this.apiErrorSubject.next(apiError);
    return throwError(() => apiError);
  }

  /**
   * Clear error state
   */
  private clearError() {
    this.apiErrorSubject.next(null);
  }

  /**
   * Get current error
   */
  getError(): ApiError | null {
    return this.apiErrorSubject.value;
  }
}
