package com.example.customermanagement.service;

import com.example.customermanagement.dto.CustomerDTO;
import com.example.customermanagement.dto.PaginatedResponse;
import com.example.customermanagement.entity.Customer;
import com.example.customermanagement.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerService {
    private final CustomerRepository customerRepository;

    public PaginatedResponse<CustomerDTO> getAllCustomers(int page, int pageSize, String search) {
        Pageable pageable = PageRequest.of(page - 1, pageSize, Sort.by("createdAt").descending());

        Page<Customer> customers;
        if (search != null && !search.isEmpty()) {
            customers = customerRepository.searchCustomers(search, pageable);
        } else {
            customers = customerRepository.findAllCustomers(pageable);
        }

        return PaginatedResponse.<CustomerDTO>builder()
                .data(customers.stream()
                        .map(this::convertToDTO)
                        .collect(Collectors.toList()))
                .total(customers.getTotalElements())
                .page(page)
                .pageSize(pageSize)
                .totalPages(customers.getTotalPages())
                .build();
    }

    public CustomerDTO getCustomerById(UUID id) {
        Optional<Customer> customer = customerRepository.findById(id);
        if (customer.isEmpty()) {
            throw new RuntimeException("Customer not found with id: " + id);
        }
        return convertToDTO(customer.get());
    }

    public CustomerDTO createCustomer(CustomerDTO customerDTO) {
        // Check if email already exists
        if (customerRepository.findByEmail(customerDTO.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists: " + customerDTO.getEmail());
        }

        Customer customer = convertToEntity(customerDTO);
        customer = customerRepository.save(customer);
        return convertToDTO(customer);
    }

    public CustomerDTO updateCustomer(UUID id, CustomerDTO customerDTO) {
        Optional<Customer> customerOptional = customerRepository.findById(id);
        if (customerOptional.isEmpty()) {
            throw new RuntimeException("Customer not found with id: " + id);
        }

        Customer customer = customerOptional.get();

        // Check if email is being changed and if it already exists
        if (!customer.getEmail().equals(customerDTO.getEmail())) {
            if (customerRepository.findByEmail(customerDTO.getEmail()).isPresent()) {
                throw new RuntimeException("Email already exists: " + customerDTO.getEmail());
            }
        }

        customer.setName(customerDTO.getName());
        customer.setEmail(customerDTO.getEmail());
        customer.setPhone(customerDTO.getPhone());
        customer.setIsExisting(customerDTO.getIsExisting());
        customer.setCity(customerDTO.getCity());

        customer = customerRepository.save(customer);
        return convertToDTO(customer);
    }

    public void deleteCustomer(UUID id) {
        Optional<Customer> customer = customerRepository.findById(id);
        if (customer.isEmpty()) {
            throw new RuntimeException("Customer not found with id: " + id);
        }
        customerRepository.deleteById(id);
    }

    public List<CustomerDTO> bulkCreateCustomers(List<CustomerDTO> customerDTOs) {
        return customerDTOs.stream()
                .map(dto -> {
                    try {
                        return createCustomer(dto);
                    } catch (RuntimeException e) {
                        // Skip duplicate emails
                        return null;
                    }
                })
                .filter(dto -> dto != null)
                .collect(Collectors.toList());
    }

    public void bulkDeleteCustomers(List<UUID> ids) {
        List<Customer> customers = customerRepository.findByIdIn(ids);
        customerRepository.deleteAll(customers);
    }

    private CustomerDTO convertToDTO(Customer customer) {
        return new CustomerDTO(
                customer.getId(),
                customer.getName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getIsExisting(),
                customer.getCity(),
                customer.getCreatedAt(),
                customer.getUpdatedAt()
        );
    }

    private Customer convertToEntity(CustomerDTO dto) {
        Customer customer = new Customer();
        customer.setName(dto.getName());
        customer.setEmail(dto.getEmail());
        customer.setPhone(dto.getPhone());
        customer.setIsExisting(dto.getIsExisting() != null ? dto.getIsExisting() : false);
        customer.setCity(dto.getCity());
        return customer;
    }
}
