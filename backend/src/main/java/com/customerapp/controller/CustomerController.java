package com.customerapp.controller;

import com.customerapp.dto.ApiResponse;
import com.customerapp.dto.BulkDeleteRequest;
import com.customerapp.dto.BulkDeleteResponse;
import com.customerapp.dto.CustomerDTO;
import com.customerapp.dto.CustomerStatsDTO;
import com.customerapp.dto.PaginatedResponse;
import com.customerapp.service.CustomerService;
import com.customerapp.service.CustomerStatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", maxAge = 3600)
public class CustomerController {

    private final CustomerService customerService;
    private final CustomerStatsService customerStatsService;

    @GetMapping
    public ResponseEntity<ApiResponse<PaginatedResponse<CustomerDTO>>> getAllCustomers(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        try {
            PaginatedResponse<CustomerDTO> response =
                    customerService.getAllCustomers(page, pageSize, search, sortBy, sortDir);
            return ResponseEntity.ok(ApiResponse.success(response, "Customers retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerDTO>> getCustomer(@PathVariable UUID id){
        try {
            CustomerDTO customer = customerService.getCustomerById(id);
            return ResponseEntity.ok(ApiResponse.success(customer, "Customer retrieved successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CustomerDTO>> createCustomer(@Valid @RequestBody CustomerDTO customerDTO){
        try {
            CustomerDTO createdCustomer = customerService.createCustomer(customerDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success(createdCustomer, "Customer created successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CustomerDTO>> updateCustomer(
            @PathVariable UUID id,
            @Valid @RequestBody CustomerDTO customerDTO) {
        try {
            CustomerDTO updatedCustomer = customerService.updateCustomer(id, customerDTO);
            return ResponseEntity.ok(ApiResponse.success(updatedCustomer, "Customer updated successfully"));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(@PathVariable UUID id){
        try {
            customerService.deleteCustomer(id);
            return ResponseEntity.ok(ApiResponse.success(null, "Customer deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/bulk/delete")

    public ResponseEntity<ApiResponse<BulkDeleteResponse>> bulkDeleteCustomers(
            @Valid @RequestBody BulkDeleteRequest request) {
        try {
            if (request.getIds() == null || request.getIds().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("No customer IDs provided"));
            }

            // Get current user ID (mock for now)
            UUID userId = UUID.fromString("00000000-0000-0000-0000-000000000001");

            int successCount = customerService.bulkDeleteCustomers(request.getIds(), userId);
            int failedCount = request.getIds().size() - successCount;

            BulkDeleteResponse response = BulkDeleteResponse.builder()
                    .successCount(successCount)
                    .failedCount(failedCount)
                    .message(successCount + " customers deleted successfully. " + failedCount + " failed.")
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response, "Bulk delete completed"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Bulk delete failed: " + e.getMessage()));
        }
    }

    @GetMapping("/statistics/dashboard")
    public ResponseEntity<ApiResponse<CustomerStatsDTO>> getCustomerStatistics() {
        try {
            CustomerStatsDTO stats = customerStatsService.getCustomerStatistics();
            return ResponseEntity.ok(ApiResponse.success(stats, "Customer statistics retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to retrieve statistics: " + e.getMessage()));
        }
    }

    @GetMapping("/statistics/count")
    public ResponseEntity<ApiResponse<Long>> getTotalCustomersCount() {
        try {
            long count = customerStatsService.getTotalCustomersCount();
            return ResponseEntity.ok(ApiResponse.success(count, "Total customers count retrieved"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }
}
