package com.customerapp.controller;

import com.customerapp.dto.ApiResponse;
import com.customerapp.dto.AuditLogDTO;
import com.customerapp.dto.PaginatedResponse;
import com.customerapp.service.AuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", maxAge = 3600)
public class AuditLogsController {

    private final AuditService auditService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PaginatedResponse<AuditLogDTO>>> getAuditLogs(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        try {
            Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by("createdAt").descending());
            Page<AuditLogDTO> auditPage = auditService.getAuditLogs(pageable);

            PaginatedResponse<AuditLogDTO> response = PaginatedResponse.<AuditLogDTO>builder()
                    .data(auditPage.getContent())
                    .total(auditPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(auditPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response, "Audit logs retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ApiResponse<PaginatedResponse<AuditLogDTO>>> getCustomerAuditLogs(
            @PathVariable UUID customerId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        try {
            Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by("createdAt").descending());
            Page<AuditLogDTO> auditPage = auditService.getAuditLogsByCustomer(customerId, pageable);

            PaginatedResponse<AuditLogDTO> response = PaginatedResponse.<AuditLogDTO>builder()
                    .data(auditPage.getContent())
                    .total(auditPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(auditPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response, 
                    "Customer audit logs retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PaginatedResponse<AuditLogDTO>>> getUserAuditLogs(
            @PathVariable UUID userId,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        try {
            Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by("createdAt").descending());
            Page<AuditLogDTO> auditPage = auditService.getAuditLogsByUser(userId, pageable);

            PaginatedResponse<AuditLogDTO> response = PaginatedResponse.<AuditLogDTO>builder()
                    .data(auditPage.getContent())
                    .total(auditPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(auditPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response, "User audit logs retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/action/{action}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PaginatedResponse<AuditLogDTO>>> getActionAuditLogs(
            @PathVariable String action,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        try {
            Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by("createdAt").descending());
            Page<AuditLogDTO> auditPage = auditService.getAuditLogsByAction(action, pageable);

            PaginatedResponse<AuditLogDTO> response = PaginatedResponse.<AuditLogDTO>builder()
                    .data(auditPage.getContent())
                    .total(auditPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(auditPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response,
                    "Audit logs for action '" + action + "' retrieved successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    @GetMapping("/by-date-range")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PaginatedResponse<AuditLogDTO>>> getAuditLogsByDateRange(
            @RequestParam String startDate,
            @RequestParam String endDate,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ISO_DATE_TIME;
            LocalDateTime start = LocalDateTime.parse(startDate, formatter);
            LocalDateTime end = LocalDateTime.parse(endDate, formatter);

            Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by("createdAt").descending());
            Page<AuditLogDTO> auditPage = auditService.getAuditLogsByDateRange(start, end, pageable);

            PaginatedResponse<AuditLogDTO> response = PaginatedResponse.<AuditLogDTO>builder()
                    .data(auditPage.getContent())
                    .total(auditPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(auditPage.getTotalPages())
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response,
                    "Audit logs retrieved for the specified date range"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Invalid date format or error retrieving logs: " + e.getMessage()));
        }
    }
}
