package com.example.customermanagement.controller;

import com.example.customermanagement.dto.ApiResponse;
import com.example.customermanagement.dto.CustomerDTO;
import com.example.customermanagement.dto.PaginatedResponse;
import com.example.customermanagement.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", maxAge = 3600)
public class CustomerController {
    private final CustomerService customerService;

    /**
     * Get all customers with pagination and search
     */
    @GetMapping
    public ResponseEntity<PaginatedResponse<CustomerDTO>> getAllCustomers(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String search) {
        try {
            PaginatedResponse<CustomerDTO> response = customerService.getAllCustomers(page, pageSize, search);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get customer by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerDTO>> getCustomerById(@PathVariable UUID id) {
        try {
            CustomerDTO customer = customerService.getCustomerById(id);
            return ResponseEntity.ok(
                    ApiResponse.<CustomerDTO>builder()
                            .success(true)
                            .message("Customer retrieved successfully")
                            .data(customer)
                            .timestamp(java.time.LocalDateTime.now().toString())
                            .build()
            );
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }
    }

    /**
     * Create new customer
     */
    @PostMapping
    public ResponseEntity<ApiResponse<CustomerDTO>> createCustomer(@Valid @RequestBody CustomerDTO customerDTO) {
        try {
            CustomerDTO created = customerService.createCustomer(customerDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.<CustomerDTO>builder()
                            .success(true)
                            .message("Customer created successfully")
                            .data(created)
                            .timestamp(java.time.LocalDateTime.now().toString())
                            .build()
                    );
        } catch (RuntimeException e) {
            if (e.getMessage().contains("already exists")) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ApiResponse.error(e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Update customer
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerDTO>> updateCustomer(
            @PathVariable UUID id,
            @Valid @RequestBody CustomerDTO customerDTO) {
        try {
            CustomerDTO updated = customerService.updateCustomer(id, customerDTO);
            return ResponseEntity.ok(
                    ApiResponse.<CustomerDTO>builder()
                            .success(true)
                            .message("Customer updated successfully")
                            .data(updated)
                            .timestamp(java.time.LocalDateTime.now().toString())
                            .build()
            );
        } catch (RuntimeException e) {
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Customer not found"));
            } else if (e.getMessage().contains("already exists")) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(ApiResponse.error(e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * Delete customer
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(@PathVariable UUID id) {
        try {
            customerService.deleteCustomer(id);
            return ResponseEntity.ok(
                    ApiResponse.<Void>builder()
                            .success(true)
                            .message("Customer deleted successfully")
                            .timestamp(java.time.LocalDateTime.now().toString())
                            .build()
            );
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Customer not found"));
        }
    }

    /**
     * Bulk create customers
     */
    @PostMapping("/bulk/create")
    public ResponseEntity<ApiResponse<List<CustomerDTO>>> bulkCreateCustomers(
            @RequestBody List<CustomerDTO> customerDTOs) {
        try {
            List<CustomerDTO> created = customerService.bulkCreateCustomers(customerDTOs);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.<List<CustomerDTO>>builder()
                            .success(true)
                            .message(created.size() + " customers created successfully")
                            .data(created)
                            .timestamp(java.time.LocalDateTime.now().toString())
                            .build()
                    );
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Error creating customers: " + e.getMessage()));
        }
    }

    /**
     * Bulk delete customers
     */
    @PostMapping("/bulk/delete")
    public ResponseEntity<ApiResponse<Void>> bulkDeleteCustomers(@RequestBody List<UUID> ids) {
        try {
            customerService.bulkDeleteCustomers(ids);
            return ResponseEntity.ok(
                    ApiResponse.<Void>builder()
                            .success(true)
                            .message(ids.size() + " customers deleted successfully")
                            .timestamp(java.time.LocalDateTime.now().toString())
                            .build()
            );
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Error deleting customers: " + e.getMessage()));
        }
    }
}
