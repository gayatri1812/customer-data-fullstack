export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface CustomerDTO {
  id?: string;
  name: string;
  nominee?: string;
  email: string;
  phone: string;
  isExisting: boolean;
  city: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type SortDirection = 'asc' | 'desc';

/**
 * Query sent to GET /api/customers. `page` is 1-based to match the backend.
 */
export interface CustomerQuery {
  page: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  sortDir?: SortDirection;
}

export interface CustomerStatsDTO {
  totalCustomers: number;
  existingCustomers: number;
  newCustomers: number;
  customersByCity: { [city: string]: number };
  customersByStatus: { [status: string]: number };
  totalCustomersPercentage: number;
}

export interface ApiError {
  status: number;
  message: string;
  details?: any;
}
