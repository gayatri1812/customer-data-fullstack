import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { SelectionModel } from '@angular/cdk/collections';
import { BehaviorSubject, Observable, Subject, forkJoin, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, switchMap, takeUntil } from 'rxjs/operators';
import { ApiService } from '../../api/services/api.service';
import { ApiResponse, CustomerDTO, CustomerQuery, PaginatedResponse, SortDirection } from '../../api/models/api.model';

interface Customer {
  /** Stable client-side key: the server id once saved, a temp id before that. */
  key: string;
  id?: string;
  name: string;
  nominee: string;
  email: string;
  phone: string;
  isExisting: boolean;
  city: string;
  /** True until the row has been persisted for the first time. */
  isNew?: boolean;
  /** Set on edit so a plain focus/blur does not trigger a pointless PUT. */
  dirty?: boolean;
}

const DEFAULT_SORT_BY = 'createdAt';
const DEFAULT_SORT_DIR: SortDirection = 'desc';
/** Matches MAX_PAGE_SIZE in CustomerService on the backend. */
const MAX_SERVER_PAGE_SIZE = 200;

@Component({
  selector: 'app-customer-list',
  imports: [CommonModule, MatTableModule, MatCheckboxModule, MatInputModule, MatFormFieldModule, MatButtonModule, MatSnackBarModule, MatDialogModule, MatPaginatorModule, MatSortModule, MatIconModule, MatTooltipModule, MatProgressSpinnerModule, FormsModule],
  templateUrl: './customer-list.component.html',
  styleUrl: './customer-list.component.scss'
})
export class CustomerListComponent implements OnInit, OnDestroy {

  displayedColumns: string[] = ['select', 'name', 'email', 'phone', 'id', 'isExisting', 'city', 'nominee', 'actions'];
  dataSource = new MatTableDataSource<Customer>([]);
  selection = new SelectionModel<Customer>(true, []);

  searchTerm: string = '';
  errors: { [rowKey: string]: { [field: string]: string } } = {};
  isLoading: boolean = false;

  // Server-driven paging state. The grid only ever holds the current page.
  totalCount: number = 0;
  pageIndex: number = 0;
  pageSize: number = 10;
  readonly pageSizeOptions = [10, 25, 50, 100];
  readonly defaultSortBy = DEFAULT_SORT_BY;
  readonly defaultSortDir = DEFAULT_SORT_DIR;

  // Whole-dataset summary, from the statistics endpoint.
  totalCustomers: number = 0;
  existingCustomers: number = 0;
  newCustomers: number = 0;

  private tempIdCounter: number = 0;
  private readonly query$ = new BehaviorSubject<CustomerQuery>({
    page: 1,
    pageSize: 10,
    sortBy: DEFAULT_SORT_BY,
    sortDir: DEFAULT_SORT_DIR
  });
  private readonly searchInput$ = new Subject<string>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    // Debounce keystrokes so typing a search term issues one request, not one per character.
    this.searchInput$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(search => this.patchQuery({ search: search || undefined, page: 1 }));

    // switchMap cancels an in-flight page request when a newer query arrives,
    // so a slow response can never overwrite a fresher one.
    this.query$.pipe(
      switchMap(query => {
        this.isLoading = true;
        return this.apiService.getCustomers(query).pipe(
          catchError(error => {
            console.error('Error loading customers:', error);
            this.notify('✗ Failed to load customers from database', 'error-snackbar');
            return of(null);
          })
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(response => {
      this.isLoading = false;
      if (!response) {
        return;
      }
      const page = response.data;
      this.dataSource.data = (page?.data ?? []).map(dto => this.toCustomer(dto));
      this.totalCount = page?.total ?? 0;
      this.selection.clear();
      this.errors = {};
    });

    this.loadStatistics();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ---------------------------------------------------------------------------
  // Query plumbing
  // ---------------------------------------------------------------------------

  private patchQuery(patch: Partial<CustomerQuery>) {
    const next: CustomerQuery = { ...this.query$.value, ...patch };
    this.pageIndex = next.page - 1;
    this.pageSize = next.pageSize;
    this.query$.next(next);
  }

  /** Re-issue the current query, e.g. after a mutation. */
  private reload() {
    this.query$.next({ ...this.query$.value });
  }

  onSearchChange() {
    this.searchInput$.next(this.searchTerm.trim());
  }

  onPageChange(event: PageEvent) {
    this.patchQuery({ page: event.pageIndex + 1, pageSize: event.pageSize });
  }

  onSortChange(sortState: Sort) {
    if (!sortState.direction) {
      this.patchQuery({ sortBy: DEFAULT_SORT_BY, sortDir: DEFAULT_SORT_DIR, page: 1 });
      return;
    }
    this.patchQuery({
      sortBy: sortState.active,
      sortDir: sortState.direction as SortDirection,
      page: 1
    });
  }

  private loadStatistics() {
    this.apiService.getCustomerStats().pipe(
      catchError(error => {
        console.error('Error loading statistics:', error);
        return of(null);
      }),
      takeUntil(this.destroy$)
    ).subscribe(response => {
      const stats = response?.data;
      if (!stats) {
        return;
      }
      this.totalCustomers = stats.totalCustomers;
      this.existingCustomers = stats.existingCustomers;
      this.newCustomers = stats.newCustomers;
    });
  }

  /** Called from the template after a change that affects the summary counts. */
  updateSummary() {
    this.loadStatistics();
  }

  private toCustomer(dto: CustomerDTO): Customer {
    return {
      key: dto.id ?? this.generateTempId(),
      id: dto.id,
      name: dto.name,
      nominee: dto.nominee ?? '',
      email: dto.email,
      phone: dto.phone,
      isExisting: dto.isExisting,
      city: dto.city,
      isNew: false,
      dirty: false
    };
  }

  private generateTempId(): string {
    return `temp_${Date.now()}_${++this.tempIdCounter}`;
  }

  private notify(message: string, panelClass: string, duration: number = 5000) {
    this.snackBar.open(message, 'Close', {
      duration,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: [panelClass]
    });
  }

  // ---------------------------------------------------------------------------
  // Validation
  // ---------------------------------------------------------------------------

  validateCustomer(customer: Customer): boolean {
    const rowErrors: { [field: string]: string } = {};

    if (!customer.name || customer.name.trim() === '') {
      rowErrors['name'] = 'Customer name is required';
    }

    if (!customer.nominee || customer.nominee.trim() === '') {
      rowErrors['nominee'] = 'Nominee is required';
    }

    if (!customer.email || customer.email.trim() === '') {
      rowErrors['email'] = 'Email is required';
    } else if (!this.isValidEmail(customer.email)) {
      rowErrors['email'] = 'Invalid email format';
    }

    if (!customer.phone || customer.phone.trim() === '') {
      rowErrors['phone'] = 'Phone is required';
    }

    if (!customer.city || customer.city.trim() === '') {
      rowErrors['city'] = 'City is required';
    }

    this.errors[customer.key] = rowErrors;
    return Object.keys(rowErrors).length === 0;
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  markDirty(customer: Customer) {
    customer.dirty = true;
  }

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------

  addCustomer() {
    const newCustomer: Customer = {
      key: this.generateTempId(),
      name: '',
      nominee: '',
      email: '',
      phone: '',
      isExisting: false,
      city: '',
      isNew: true,
      dirty: true
    };

    // Show the blank row at the top of the current page until it is saved.
    this.dataSource.data = [newCustomer, ...this.dataSource.data];
  }

  saveCustomerToDatabase(customer: Customer) {
    // A blur with no edit should not cost a round trip.
    if (!customer.dirty) {
      return;
    }
    if (!this.validateCustomer(customer)) {
      return;
    }

    const dto: CustomerDTO = {
      name: customer.name,
      nominee: customer.nominee,
      email: customer.email,
      phone: customer.phone,
      isExisting: customer.isExisting,
      city: customer.city
    };

    this.isLoading = true;
    const request = customer.isNew || !customer.id
      ? this.apiService.createCustomer(dto)
      : this.apiService.updateCustomer(customer.id, dto);

    request.subscribe({
      next: response => {
        const saved = response?.data;
        if (saved?.id) {
          customer.id = saved.id;
          customer.key = saved.id;
        }
        const wasNew = customer.isNew;
        customer.isNew = false;
        customer.dirty = false;
        this.isLoading = false;
        this.notify(wasNew ? '✓ Customer saved successfully!' : '✓ Customer updated successfully!', 'success-snackbar');
        this.loadStatistics();
      },
      error: error => {
        console.error('Error saving customer:', error);
        this.isLoading = false;
        this.notify(`✗ ${error?.message ?? 'Failed to save customer'}`, 'error-snackbar', 10000);
      }
    });
  }

  deleteCustomer(customer: Customer) {
    const dialogRef = this.dialog.open(ConfirmDeleteDialog, {
      width: '400px',
      data: { name: customer.name }
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (!result) {
        return;
      }

      // Never persisted: just drop it from the current page.
      if (customer.isNew || !customer.id) {
        this.dataSource.data = this.dataSource.data.filter(c => c !== customer);
        return;
      }

      this.isLoading = true;
      this.apiService.deleteCustomer(customer.id).subscribe({
        next: () => {
          this.notify('✓ Customer deleted successfully!', 'success-snackbar');
          this.loadStatistics();
          this.reload();
        },
        error: error => {
          console.error('Error deleting customer:', error);
          this.isLoading = false;
          this.notify('✗ Failed to delete customer', 'error-snackbar', 10000);
        }
      });
    });
  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numRows > 0 && numSelected === numRows;
  }

  toggleAllRows() {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.dataSource.data.forEach(row => this.selection.select(row));
    }
  }

  bulkDelete() {
    if (this.selection.selected.length === 0) {
      this.notify('⚠ Please select customers to delete', 'warning-snackbar');
      return;
    }

    const dialogRef = this.dialog.open(ConfirmBulkDeleteDialog, {
      width: '400px',
      data: { count: this.selection.selected.length }
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (!result) {
        return;
      }

      const persisted = this.selection.selected.filter(c => !c.isNew && c.id);
      const unsaved = this.selection.selected.filter(c => c.isNew || !c.id);

      if (unsaved.length > 0) {
        const unsavedRows = new Set(unsaved);
        this.dataSource.data = this.dataSource.data.filter(c => !unsavedRows.has(c));
      }

      if (persisted.length === 0) {
        this.selection.clear();
        return;
      }

      const deletedCount = persisted.length;
      this.isLoading = true;
      this.apiService.bulkDeleteCustomers(persisted.map(c => c.id as string)).subscribe({
        next: () => {
          this.selection.clear();
          this.notify(`✓ ${deletedCount} customers deleted successfully!`, 'success-snackbar');
          this.loadStatistics();
          this.reload();
        },
        error: error => {
          console.error('Error bulk deleting customers:', error);
          this.isLoading = false;
          this.notify('✗ Failed to delete customers', 'error-snackbar', 10000);
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // CSV
  // ---------------------------------------------------------------------------

  /**
   * Exports every row matching the current search/sort, not just the visible
   * page, by walking the server pages at the maximum allowed page size.
   */
  exportToCSV() {
    this.isLoading = true;
    const baseQuery: CustomerQuery = { ...this.query$.value, page: 1, pageSize: MAX_SERVER_PAGE_SIZE };

    this.apiService.getCustomers(baseQuery).pipe(
      switchMap((first: ApiResponse<PaginatedResponse<CustomerDTO>>) => {
        const firstPage = first?.data;
        const rows = firstPage?.data ?? [];
        const totalPages = firstPage?.totalPages ?? 1;

        if (totalPages <= 1) {
          return of(rows);
        }

        const remaining: Observable<ApiResponse<PaginatedResponse<CustomerDTO>>>[] = [];
        for (let page = 2; page <= totalPages; page++) {
          remaining.push(this.apiService.getCustomers({ ...baseQuery, page }));
        }

        return forkJoin(remaining).pipe(
          map(responses => rows.concat(...responses.map(r => r?.data?.data ?? [])))
        );
      }),
      catchError(error => {
        console.error('Error exporting customers:', error);
        return of(null);
      }),
      takeUntil(this.destroy$)
    ).subscribe(rows => {
      this.isLoading = false;
      if (!rows) {
        this.notify('✗ Failed to export customers', 'error-snackbar', 10000);
        return;
      }
      this.downloadCSV(this.convertToCSV(rows));
      this.notify(`✓ Exported ${rows.length} customers to CSV!`, 'success-snackbar');
    });
  }

  private downloadCSV(csvContent: string) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `customers_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  convertToCSV(data: CustomerDTO[]): string {
    const header = ['Customer Name', 'Email', 'Phone', 'Nominee', 'Existing or New', 'Customer Address City'];
    const rows = data.map(c => [
      `"${c.name ?? ''}"`,
      `"${c.email ?? ''}"`,
      `"${c.phone ?? ''}"`,
      `"${c.nominee ?? ''}"`,
      c.isExisting ? 'Existing' : 'New',
      `"${c.city ?? ''}"`
    ]);
    return [header, ...rows].map(row => row.join(',')).join('\n');
  }

  /**
   * Imports a CSV and persists every row, then reloads from the server so the
   * imported customers survive paging.
   */
  importFromCSV(event: any) {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      let parsed: CustomerDTO[] = [];
      try {
        parsed = this.parseCSV(e.target.result);
      } catch (error) {
        console.error('Error parsing CSV:', error);
        this.notify('✗ Error importing CSV file', 'error-snackbar', 10000);
        event.target.value = '';
        return;
      }

      if (parsed.length === 0) {
        this.notify('⚠ No valid rows found in CSV', 'warning-snackbar');
        event.target.value = '';
        return;
      }

      this.isLoading = true;
      // Each row is created independently; a rejected row must not abort the rest.
      forkJoin(
        parsed.map(dto => this.apiService.createCustomer(dto).pipe(
          map(() => true),
          catchError(() => of(false))
        ))
      ).pipe(takeUntil(this.destroy$)).subscribe(results => {
        const imported = results.filter(Boolean).length;
        const failed = results.length - imported;
        this.isLoading = false;
        this.notify(
          failed === 0
            ? `✓ ${imported} customers imported successfully!`
            : `⚠ ${imported} imported, ${failed} failed (duplicate email or invalid data)`,
          failed === 0 ? 'success-snackbar' : 'warning-snackbar',
          10000
        );
        this.loadStatistics();
        this.reload();
      });

      event.target.value = '';
    };
    reader.readAsText(file);
  }

  private parseCSV(csv: string): CustomerDTO[] {
    const lines = csv.split('\n').slice(1);
    const customers: CustomerDTO[] = [];

    for (const line of lines) {
      if (!line.trim()) {
        continue;
      }
      const values = this.parseCSVLine(line);
      if (values.length >= 6) {
        customers.push({
          name: values[0],
          email: values[1],
          phone: values[2],
          nominee: values[3],
          isExisting: values[4].toLowerCase() === 'existing',
          city: values[5]
        });
      }
    }
    return customers;
  }

  parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        insideQuotes = !insideQuotes;
      } else if (char === ',' && !insideQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  }
}

import { Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-confirm-delete-dialog',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Confirm Delete</h2>
    <mat-dialog-content>
      <p>Are you sure you want to delete <strong>{{ data.name }}</strong>?</p>
      <p style="color: #d32f2f; font-size: 12px;">This action cannot be undone.</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="warn" (click)="onConfirm()">Delete</button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      padding: 20px 24px;
    }
    mat-dialog-actions {
      padding: 0 24px 16px 24px;
    }
    p {
      margin: 8px 0;
    }
  `]
})
export class ConfirmDeleteDialog {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDeleteDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { name: string }
  ) {}

  onConfirm() {
    this.dialogRef.close(true);
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}

@Component({
  selector: 'app-confirm-bulk-delete-dialog',
  imports: [MatDialogModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Confirm Bulk Delete</h2>
    <mat-dialog-content>
      <p>Are you sure you want to delete <strong>{{ data.count }} customer(s)</strong>?</p>
      <p style="color: #d32f2f; font-size: 12px;">This action cannot be undone.</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Cancel</button>
      <button mat-raised-button color="warn" (click)="onConfirm()">Delete All</button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      padding: 20px 24px;
    }
    mat-dialog-actions {
      padding: 0 24px 16px 24px;
    }
    p {
      margin: 8px 0;
    }
  `]
})
export class ConfirmBulkDeleteDialog {
  constructor(
    public dialogRef: MatDialogRef<ConfirmBulkDeleteDialog>,
    @Inject(MAT_DIALOG_DATA) public data: { count: number }
  ) {}

  onConfirm() {
    this.dialogRef.close(true);
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
