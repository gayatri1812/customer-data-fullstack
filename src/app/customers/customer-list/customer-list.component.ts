import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormsModule } from '@angular/forms';
import { SelectionModel } from '@angular/cdk/collections';
import { ApiService } from '../../api/services/api.service';
import { CustomerDTO } from '../../api/models/api.model';

interface Customer {
  id?: string;
  name: string;
  email: string;
  phone: string;
  isExisting: boolean;
  city: string;
}

interface HistoryState {
  data: Customer[];
}

@Component({
  selector: 'app-customer-list',
  imports: [CommonModule, MatTableModule, MatCheckboxModule, MatInputModule, MatFormFieldModule, MatButtonModule, MatSnackBarModule, MatDialogModule, MatPaginatorModule, MatSortModule, MatIconModule, MatTooltipModule, MatProgressSpinnerModule, FormsModule],
  templateUrl: './customer-list.component.html',
  styleUrl: './customer-list.component.scss'
})
export class CustomerListComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['select', 'name', 'email', 'phone', 'id', 'isExisting', 'city', 'actions'];
  dataSource = new MatTableDataSource<Customer>([
    { id: '1', name: 'John Doe', email: 'john@example.com', phone: '+91-9876543210', isExisting: true, city: 'Mumbai' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', phone: '+91-9876543211', isExisting: false, city: 'Delhi' },
    { id: '3', name: 'Bob Johnson', email: 'bob@example.com', phone: '+91-9876543212', isExisting: true, city: 'Mumbai' },
    { id: '4', name: 'Alice Brown', email: 'alice@example.com', phone: '+91-9876543213', isExisting: false, city: 'Bangalore' },
    { id: '5', name: 'Charlie Wilson', email: 'charlie@example.com', phone: '+91-9876543214', isExisting: true, city: 'Chennai' },
    { id: '6', name: 'Diana Prince', email: 'diana@example.com', phone: '+91-9876543215', isExisting: false, city: 'Hyderabad' },
    { id: '7', name: 'Eve Martin', email: 'eve@example.com', phone: '+91-9876543216', isExisting: true, city: 'Pune' },
    { id: '8', name: 'Frank Miller', email: 'frank@example.com', phone: '+91-9876543217', isExisting: false, city: 'Kolkata' },
    { id: '9', name: 'Grace Lee', email: 'grace@example.com', phone: '+91-9876543218', isExisting: true, city: 'Delhi' },
    { id: '10', name: 'Henry Davis', email: 'henry@example.com', phone: '+91-9876543219', isExisting: false, city: 'Mumbai' },
  ]);

  selection = new SelectionModel<Customer>(true, []);
  originalData: Customer[] = [];
  searchTerm: string = '';
  errors: { [customerId: string]: { [key: string]: string } } = {};
  isLoading: boolean = false;
  tempIdCounter: number = 0;
  
  // History management
  history: HistoryState[] = [];
  historyIndex: number = -1;
  duplicateWarnings: { [customerId: string]: { [key: string]: string } } = {};

  // Summary
  totalCustomers: number = 0;
  existingCustomers: number = 0;
  newCustomers: number = 0;

  constructor(
    private snackBar: MatSnackBar, 
    private dialog: MatDialog,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    this.loadCustomersFromDatabase();
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.setupFilterPredicate();
    this.updateSummary();
  }

  // Load data from backend database
  loadCustomersFromDatabase() {
    this.isLoading = true;
    this.apiService.getCustomers(1, 100).subscribe(
      (response) => {
        // Map API response to component format
        const responseData = response?.data ?? response;
        const customerDtos = Array.isArray(responseData)
          ? responseData
          : Array.isArray((responseData as any)?.data)
            ? (responseData as any).data
            : [];
        if (!Array.isArray(customerDtos)) {
          console.warn('Unexpected customer response shape', response);
        }

        const customers = customerDtos.map((dto: any) => ({
          id: dto.id || '',
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          isExisting: dto.isExisting,
          city: dto.city
        }));
        this.dataSource.data = customers;
        this.originalData = JSON.parse(JSON.stringify(customers));
        this.addToHistory();
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading customers:', error);
        this.snackBar.open('✗ Failed to load customers from database', 'Close', {
          duration: 10000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
        this.isLoading = false;
      }
    );
  }

  updateSummary() {
    this.totalCustomers = this.dataSource.data.length;
    this.existingCustomers = this.dataSource.data.filter(c => c.isExisting).length;
    this.newCustomers = this.dataSource.data.filter(c => !c.isExisting).length;
  }

  setupFilterPredicate() {
    this.dataSource.filterPredicate = (data: Customer, filter: string) => {
      const searchStr = filter.toLowerCase();
      return (
        data.name.toLowerCase().includes(searchStr) ||
        (data.id || '').toLowerCase().includes(searchStr) ||
        data.city.toLowerCase().includes(searchStr)
      );
    };
  }

  onSearchChange() {
    this.dataSource.filter = this.searchTerm;
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  addToHistory() {
    this.history = this.history.slice(0, this.historyIndex + 1);
    this.history.push({ data: JSON.parse(JSON.stringify(this.dataSource.data)) });
    this.historyIndex++;
    this.updateSummary();
  }

  undo() {
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.dataSource.data = JSON.parse(JSON.stringify(this.history[this.historyIndex].data));
      this.dataSource._updateChangeSubscription();
      this.snackBar.open('↶ Undo successful', 'Close', {
        duration: 5000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['info-snackbar']
      });
    }
  }

  redo() {
    if (this.historyIndex < this.history.length - 1) {
      this.historyIndex++;
      this.dataSource.data = JSON.parse(JSON.stringify(this.history[this.historyIndex].data));
      this.dataSource._updateChangeSubscription();
      this.snackBar.open('↷ Redo successful', 'Close', {
        duration: 5000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['info-snackbar']
      });
    }
  }

  validateCustomer(customer: Customer): boolean {
    const customerId = customer.id || this.generateTempId();
    if (!this.errors[customerId]) {
      this.errors[customerId] = {};
    }
    
    this.errors[customerId] = {};
    
    if (!customer.name || customer.name.trim() === '') {
      this.errors[customerId]['name'] = 'Customer name is required';
    }
    
    if (!customer.email || customer.email.trim() === '') {
      this.errors[customerId]['email'] = 'Email is required';
    } else if (!this.isValidEmail(customer.email)) {
      this.errors[customerId]['email'] = 'Invalid email format';
    }
    
    if (!customer.phone || customer.phone.trim() === '') {
      this.errors[customerId]['phone'] = 'Phone is required';
    }
    
    if (!customer.id || customer.id.trim() === '') {
      this.errors[customerId]['id'] = 'Customer ID is required';
    } else if (this.isIdDuplicate(customer)) {
      this.errors[customerId]['id'] = 'Customer ID must be unique';
    }
    
    if (!customer.city || customer.city.trim() === '') {
      this.errors[customerId]['city'] = 'City is required';
    }
    
    return Object.keys(this.errors[customerId]).length === 0;
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isIdDuplicate(customer: Customer): boolean {
    return this.dataSource.data.some(c => c.id === customer.id && c !== customer);
  }

  checkDuplicate(customeriden: string) {
    const customer = this.dataSource.data.find(c => c.id === customeriden);
    if (!customer) return;
    
    const customerId = customer.id || this.generateTempId();
    if (!this.duplicateWarnings[customerId]) {
      this.duplicateWarnings[customerId] = {};
    }
    
    const isDuplicate = this.dataSource.data.filter(c => c.id === customerId).length > 1;
    if (isDuplicate) {
      this.duplicateWarnings[customerId]['id'] = '⚠ This ID already exists!';
    } else {
      delete this.duplicateWarnings[customerId]['id'];
      if (Object.keys(this.duplicateWarnings[customerId]).length === 0) {
        delete this.duplicateWarnings[customerId];
      }
    }
  }

  generateTempId(): string {
    return `temp_${Date.now()}_${++this.tempIdCounter}`;
  }

  addCustomer() {
    const newCustomer: Customer = {
      id: this.generateTempId(), // Temporary ID for new customer
      name: '',
      email: '',
      phone: '',
      isExisting: false,
      city: ''
    };
    
    // Add to local view first (for UX)
    this.dataSource.data = [newCustomer, ...this.dataSource.data];
    this.dataSource._updateChangeSubscription();
    this.addToHistory();
  }

  // Save customer to database (called when user finishes editing)
  saveCustomerToDatabase(customer: Customer) {
    // Validate before saving
    if (!this.validateCustomer(customer)) {
      return;
    }

    this.isLoading = true;
    const dto: CustomerDTO = {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      isExisting: customer.isExisting,
      city: customer.city
    };

    // If ID is empty, it's a new customer
    if (!customer.id || customer.id.trim() === '') {
      this.apiService.createCustomer(dto).subscribe(
        (response) => {
          // Update customer with auto-generated ID from backend
          customer.id = response.data.id;
          this.snackBar.open('✓ Customer saved successfully!', 'Close', {
            duration: 5000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
          this.isLoading = false;
        },
        (error) => {
          console.error('Error saving customer:', error);
          this.snackBar.open('✗ Failed to save customer', 'Close', {
            duration: 10000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
          this.isLoading = false;
        }
      );
    } else {
      // Update existing customer
      this.apiService.updateCustomer(customer.id, dto).subscribe(
        (response) => {
          this.snackBar.open('✓ Customer updated successfully!', 'Close', {
            duration: 5000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['success-snackbar']
          });
          this.isLoading = false;
        },
        (error) => {
          console.error('Error updating customer:', error);
          this.snackBar.open('✗ Failed to update customer', 'Close', {
            duration: 10000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
          this.isLoading = false;
        }
      );
    }
  }

  deleteCustomer(customer: Customer) {
    const dialogRef = this.dialog.open(ConfirmDeleteDialog, {
      width: '400px',
      data: { name: customer.name }
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        // If customer has no ID, just remove from UI (not saved yet)
        if (!customer.id || customer.id.trim() === '') {
          this.dataSource.data = this.dataSource.data.filter(c => c !== customer);
          this.dataSource._updateChangeSubscription();
          this.addToHistory();
          return;
        }

        // Delete from database
        this.isLoading = true;
        this.apiService.deleteCustomer(customer.id).subscribe(
          () => {
            this.dataSource.data = this.dataSource.data.filter(c => c !== customer);
            this.dataSource._updateChangeSubscription();
            this.addToHistory();
            this.snackBar.open('✓ Customer deleted successfully!', 'Close', {
              duration: 10000,
              horizontalPosition: 'right',
              verticalPosition: 'top',
              panelClass: ['success-snackbar']
            });
            this.isLoading = false;
          },
          (error) => {
            console.error('Error deleting customer:', error);
            this.snackBar.open('✗ Failed to delete customer', 'Close', {
              duration: 10000,
              horizontalPosition: 'right',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            });
            this.isLoading = false;
          }
        );
      }
    });
  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.dataSource.data.length;
    return numSelected === numRows;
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
      this.snackBar.open('⚠ Please select customers to delete', 'Close', {
        duration: 10000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['warning-snackbar']
      });
      return;
    }

    const dialogRef = this.dialog.open(ConfirmBulkDeleteDialog, {
      width: '400px',
      data: { count: this.selection.selected.length }
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        const selectedWithIds = this.selection.selected.filter(c => c.id && c.id.trim() !== '');
        const selectedWithoutIds = this.selection.selected.filter(c => !c.id || c.id.trim() === '');
        
        // Remove customers without IDs from UI (never saved)
        selectedWithoutIds.forEach(c => {
          this.dataSource.data = this.dataSource.data.filter(cus => cus !== c);
        });

        // Delete customers with IDs from database
        if (selectedWithIds.length > 0) {
          this.isLoading = true;
          const idsToDelete = selectedWithIds.map(c => c.id);
          this.apiService.bulkDeleteCustomers(idsToDelete as string[]).subscribe(
            () => {
              const selectedIds = new Set(idsToDelete);
              this.dataSource.data = this.dataSource.data.filter(c => !selectedIds.has(c.id));
              this.dataSource._updateChangeSubscription();
              this.addToHistory();
              this.selection.clear();
              this.snackBar.open(`✓ ${this.selection.selected.length} customers deleted successfully!`, 'Close', {
                duration: 10000,
                horizontalPosition: 'right',
                verticalPosition: 'top',
                panelClass: ['success-snackbar']
              });
              this.isLoading = false;
            },
            (error) => {
              console.error('Error bulk deleting customers:', error);
              this.snackBar.open('✗ Failed to delete customers', 'Close', {
                duration: 10000,
                horizontalPosition: 'right',
                verticalPosition: 'top',
                panelClass: ['error-snackbar']
              });
              this.isLoading = false;
            }
          );
        } else {
          this.dataSource._updateChangeSubscription();
          this.addToHistory();
          this.selection.clear();
        }
      }
    });
  }

  exportToCSV() {
    const csvContent = this.convertToCSV(this.dataSource.data);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `customers_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    this.snackBar.open('✓ Data exported to CSV successfully!', 'Close', {
      duration: 10000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
  }

  convertToCSV(data: Customer[]): string {
    const header = ['Customer Name', 'Email', 'Phone', 'Customer ID', 'Existing or New', 'Customer Address City'];
    const rows = data.map(c => [
      `"${c.name}"`,
      `"${c.email}"`,
      `"${c.phone}"`,
      `"${c.id}"`,
      c.isExisting ? 'Existing' : 'New',
      `"${c.city}"`
    ]);
    return [header, ...rows].map(row => row.join(',')).join('\n');
  }

  importFromCSV(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        try {
          const csv = e.target.result;
          const lines = csv.split('\n').slice(1);
          const importedCustomers: Customer[] = [];

          for (const line of lines) {
            if (line.trim()) {
              const values = this.parseCSVLine(line);
              if (values.length >= 6) {
                importedCustomers.push({
                  name: values[0],
                  email: values[1],
                  phone: values[2],
                  id: values[3],
                  isExisting: values[4].toLowerCase() === 'existing',
                  city: values[5]
                });
              }
            }
          }

          if (importedCustomers.length > 0) {
            this.dataSource.data = [...importedCustomers, ...this.dataSource.data];
            this.dataSource._updateChangeSubscription();
            this.addToHistory();
            this.snackBar.open(`✓ ${importedCustomers.length} customers imported successfully!`, 'Close', {
              duration: 10000,
              horizontalPosition: 'right',
              verticalPosition: 'top',
              panelClass: ['success-snackbar']
            });
          }
        } catch (error) {
          this.snackBar.open('✗ Error importing CSV file', 'Close', {
            duration: 10000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
        }
        event.target.value = '';
      };
      reader.readAsText(file);
    }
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

  save() {
    // Validate all customers
    let isValid = true;
    for (const customer of this.dataSource.data) {
      if (!this.validateCustomer(customer)) {
        isValid = false;
        break;
      }
    }

    if (!isValid) {
      this.snackBar.open('⚠ Please fix validation errors before saving', 'Close', {
        duration: 10000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
        panelClass: ['warning-snackbar']
      });
      return;
    }

    this.originalData = JSON.parse(JSON.stringify(this.dataSource.data));
    this.addToHistory();
    this.snackBar.open('✓ Customer data saved successfully!', 'Close', {
      duration: 10000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
    console.log('Saved data:', this.dataSource.data);
  }

  cancel() {
    this.dataSource.data = JSON.parse(JSON.stringify(this.originalData));
    this.dataSource._updateChangeSubscription();
    this.errors = {};
    this.snackBar.open('↻ Changes cancelled. Data restored to last saved state.', 'Close', {
      duration: 10000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['info-snackbar']
    });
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
