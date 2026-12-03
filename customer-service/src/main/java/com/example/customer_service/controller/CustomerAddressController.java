package com.example.customer_service.controller;

import com.example.customer_service.dto.CustomerAddressCreateRequest;
import com.example.customer_service.dto.CustomerAddressRequest;
import com.example.customer_service.dto.CustomerAddressResponse;
import com.example.customer_service.service.CustomerAddressService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/addresses")
public class CustomerAddressController {
    private final CustomerAddressService service;

    public CustomerAddressController(CustomerAddressService service) {
        this.service = service;
    }

    @GetMapping
    public List<CustomerAddressResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public CustomerAddressResponse getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerAddressResponse create(@Valid @RequestBody CustomerAddressCreateRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    public CustomerAddressResponse update(@PathVariable Long id, @Valid @RequestBody CustomerAddressRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
