package com.customerapp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerStatsDTO {
    private long totalCustomers;
    private long existingCustomers;
    private long newCustomers;
    private Map<String, Long> customersByCity;
    private Map<String, Long> customersByStatus;
    private double totalCustomersPercentage;
}
