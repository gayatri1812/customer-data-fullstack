package com.customerapp.service;

import com.customerapp.dto.CustomerDTO;
import com.customerapp.dto.PaginatedResponse;
import com.customerapp.entity.Customer;
import com.customerapp.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomerService {

    /**
     * Columns the client is allowed to sort by. Anything else falls back to the
     * default so a caller cannot probe arbitrary entity properties.
     */
    private static final Set<String> SORTABLE_FIELDS = Set.of(
            "name", "nominee", "email", "phone", "city", "isExisting", "createdAt", "updatedAt");
    private static final String DEFAULT_SORT_FIELD = "createdAt";
    private static final int MAX_PAGE_SIZE = 200;

    private final CustomerRepository customerRepository;
    private final AuditService auditService;

    public PaginatedResponse<CustomerDTO> getAllCustomers(int page, int pageSize, String search) {
        return getAllCustomers(page, pageSize, search, DEFAULT_SORT_FIELD, "desc");
    }

    public PaginatedResponse<CustomerDTO> getAllCustomers(int page, int pageSize, String search,
                                                          String sortBy, String sortDir) {
        int safePage = Math.max(page, 1);
        int safePageSize = Math.min(Math.max(pageSize, 1), MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(safePage - 1, safePageSize, buildSort(sortBy, sortDir));

        Page<Customer> customerPage;
        if (search != null && !search.isBlank()) {
            customerPage = customerRepository.searchCustomers(search.trim(), pageable);
        } else {
            customerPage = customerRepository.findAll(pageable);
        }

        List<CustomerDTO> dtos = customerPage.getContent().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return PaginatedResponse.<CustomerDTO>builder()
                .data(dtos)
                .total(customerPage.getTotalElements())
                .page(safePage)
                .pageSize(safePageSize)
                .totalPages(customerPage.getTotalPages())
                .build();
    }

    private Sort buildSort(String sortBy, String sortDir) {
        String field = sortBy != null && SORTABLE_FIELDS.contains(sortBy) ? sortBy : DEFAULT_SORT_FIELD;
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        return Sort.by(direction, field);
    }

    public CustomerDTO getCustomerById(UUID id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
        return convertToDTO(customer);
    }

    public CustomerDTO createCustomer(CustomerDTO customerDTO) {
        if (customerRepository.existsByEmail(customerDTO.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        Customer customer = Customer.builder()
                .name(customerDTO.getName())
                .nominee(customerDTO.getNominee())
                .email(customerDTO.getEmail())
                .phone(customerDTO.getPhone())
                .isExisting(customerDTO.getIsExisting() != null ? customerDTO.getIsExisting() : false)
                .city(customerDTO.getCity())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        Customer savedCustomer = customerRepository.save(customer);
        return convertToDTO(savedCustomer);
    }

    public CustomerDTO createCustomer(CustomerDTO customerDTO, UUID userId) {
        CustomerDTO created = createCustomer(customerDTO);
        auditService.logAction(created.getId(), userId, "CREATE", "CUSTOMER",
                "Customer created: " + created.getName() + " (" + created.getEmail() + ")", null, created);
        return created;
    }

    public CustomerDTO updateCustomer(UUID id, CustomerDTO customerDTO) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));

        // Check if email is being changed and if it already exists
        if (!customer.getEmail().equals(customerDTO.getEmail()) && customerRepository.existsByEmail(customerDTO.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        customer.setName(customerDTO.getName());
        customer.setNominee(customerDTO.getNominee());
        customer.setEmail(customerDTO.getEmail());
        customer.setPhone(customerDTO.getPhone());
        customer.setIsExisting(customerDTO.getIsExisting());
        customer.setCity(customerDTO.getCity());
        customer.setUpdatedAt(LocalDateTime.now());

        Customer updatedCustomer = customerRepository.save(customer);
        return convertToDTO(updatedCustomer);
    }

    public CustomerDTO updateCustomer(UUID id, CustomerDTO customerDTO, UUID userId) {
        Customer oldCustomer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
        CustomerDTO oldDTO = convertToDTO(oldCustomer);
        
        CustomerDTO updated = updateCustomer(id, customerDTO);
        
        auditService.logAction(id, userId, "UPDATE", "CUSTOMER",
                "Customer updated: " + updated.getName(), oldDTO, updated);
        return updated;
    }

    public void deleteCustomer(UUID id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
        customerRepository.delete(customer);
    }

    public void deleteCustomer(UUID id, UUID userId) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found with id: " + id));
        CustomerDTO customerDTO = convertToDTO(customer);
        customerRepository.delete(customer);
        auditService.logAction(id, userId, "DELETE", "CUSTOMER",
                "Customer deleted: " + customerDTO.getName() + " (" + customerDTO.getEmail() + ")", customerDTO, null);
    }

    public void deleteCustomers(List<UUID> ids) {
        customerRepository.deleteAllById(ids);
    }

    public int bulkDeleteCustomers(List<UUID> ids, UUID userId) {
        int successCount = 0;
        for (UUID id : ids) {
            try {
                deleteCustomer(id, userId);
                successCount++;
            } catch (Exception e) {
                // Log error but continue with next customer
                System.err.println("Error deleting customer " + id + ": " + e.getMessage());
            }
        }
        return successCount;
    }

    private CustomerDTO convertToDTO(Customer customer) {
        return CustomerDTO.builder()
                .id(customer.getId())
                .name(customer.getName())
                .nominee(customer.getNominee())
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .isExisting(customer.getIsExisting())
                .city(customer.getCity())
                .createdAt(customer.getCreatedAt() != null ? customer.getCreatedAt().toString() : null)
                .updatedAt(customer.getUpdatedAt() != null ? customer.getUpdatedAt().toString() : null)
                .build();
    }
}
