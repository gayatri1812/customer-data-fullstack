package com.customerapp.service;

import com.customerapp.dto.AuditLogDTO;
import com.customerapp.entity.AuditLog;
import com.customerapp.repository.AuditLogRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    public void logAction(UUID customerId, UUID userId, String action, String entityType, 
                          String description, Object oldValue, Object newValue) {
        try {
            AuditLog auditLog = AuditLog.builder()
                    .customerId(customerId)
                    .userId(userId)
                    .action(action)
                    .entityType(entityType)
                    .description(description)
                    .oldValue(oldValue != null ? objectMapper.writeValueAsString(oldValue) : null)
                    .newValue(newValue != null ? objectMapper.writeValueAsString(newValue) : null)
                    .build();
            auditLogRepository.save(auditLog);
        } catch (Exception e) {
            // Log error but don't throw exception to avoid breaking main flow
            System.err.println("Error logging audit: " + e.getMessage());
        }
    }

    public void logAction(UUID userId, String action, String entityType, String description) {
        logAction(null, userId, action, entityType, description, null, null);
    }

    public Page<AuditLogDTO> getAuditLogs(Pageable pageable) {
        return auditLogRepository.findAll(pageable)
                .map(this::convertToDTO);
    }

    public Page<AuditLogDTO> getAuditLogsByCustomer(UUID customerId, Pageable pageable) {
        return auditLogRepository.findByCustomerId(customerId, pageable)
                .map(this::convertToDTO);
    }

    public Page<AuditLogDTO> getAuditLogsByUser(UUID userId, Pageable pageable) {
        return auditLogRepository.findByUserId(userId, pageable)
                .map(this::convertToDTO);
    }

    public Page<AuditLogDTO> getAuditLogsByAction(String action, Pageable pageable) {
        return auditLogRepository.findByAction(action, pageable)
                .map(this::convertToDTO);
    }

    public Page<AuditLogDTO> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate, Pageable pageable) {
        return auditLogRepository.findByDateRange(startDate, endDate, pageable)
                .map(this::convertToDTO);
    }

    public List<AuditLogDTO> getRecentActivity(UUID customerId, UUID userId) {
        return auditLogRepository.findRecentActivity(customerId, userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private AuditLogDTO convertToDTO(AuditLog auditLog) {
        return AuditLogDTO.builder()
                .id(auditLog.getId())
                .customerId(auditLog.getCustomerId())
                .userId(auditLog.getUserId())
                .action(auditLog.getAction())
                .oldValue(auditLog.getOldValue())
                .newValue(auditLog.getNewValue())
                .entityType(auditLog.getEntityType())
                .description(auditLog.getDescription())
                .createdAt(auditLog.getCreatedAt())
                .build();
    }
}
