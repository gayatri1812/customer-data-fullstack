package com.customerapp.service;

import com.customerapp.dto.CustomerStatsDTO;
import com.customerapp.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerStatsService {

    private final CustomerRepository customerRepository;

    public CustomerStatsDTO getCustomerStatistics() {
        long totalCustomers = customerRepository.count();
        long existingCustomers = customerRepository.countByIsExisting(true);
        long newCustomers = totalCustomers - existingCustomers;

        // Get customers by city using a DB-side GROUP BY to avoid loading all rows
        List<Object[]> rows = customerRepository.countCustomersGroupedByCity();
        Map<String, Long> customersByCity = rows.stream()
            .collect(Collectors.toMap(
                r -> (String) r[0],
                r -> ((Number) r[1]).longValue()
            ));

        // Get customers by status (existing vs new)
        Map<String, Long> customersByStatus = new HashMap<>();
        customersByStatus.put("Existing", existingCustomers);
        customersByStatus.put("New", newCustomers);

        double totalPercentage = totalCustomers > 0 ? 100.0 : 0.0;

        return CustomerStatsDTO.builder()
                .totalCustomers(totalCustomers)
                .existingCustomers(existingCustomers)
                .newCustomers(newCustomers)
                .customersByCity(customersByCity)
                .customersByStatus(customersByStatus)
                .totalCustomersPercentage(totalPercentage)
                .build();
    }

    public long getTotalCustomersCount() {
        return customerRepository.count();
    }

    public long getExistingCustomersCount() {
        return customerRepository.countByIsExisting(true);
    }

    public long getNewCustomersCount() {
        return customerRepository.count() - customerRepository.countByIsExisting(true);
    }

    public Map<String, Long> getCustomersByCity() {
        List<Object[]> rows = customerRepository.countCustomersGroupedByCity();
        return rows.stream().collect(Collectors.toMap(
            r -> (String) r[0],
            r -> ((Number) r[1]).longValue()
        ));
    }
}
