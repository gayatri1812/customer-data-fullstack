package com.customerapp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLogDTO {
    private UUID id;
    private UUID customerId;
    private UUID userId;
    private String action;
    private String oldValue;
    private String newValue;
    private String entityType;
    private String description;
    private LocalDateTime createdAt;
}
