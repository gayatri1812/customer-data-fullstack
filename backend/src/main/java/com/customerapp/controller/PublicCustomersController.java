package com.customerapp.controller;

import com.customerapp.dto.CustomerDTO;
import com.customerapp.dto.PaginatedResponse;
import com.customerapp.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/public")
@RequiredArgsConstructor
public class PublicCustomersController {

    private final CustomerService customerService;

    @GetMapping("/customers")
    public PaginatedResponse<CustomerDTO> listAll() {
        return customerService.getAllCustomers(1, 100, null);
    }
}
