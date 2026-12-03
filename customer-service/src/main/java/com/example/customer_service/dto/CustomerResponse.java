package com.example.customer_service.dto;

import java.util.List;

public record CustomerResponse(
        Long id,
        String name,
        String phone,
        String email,
        String defaultAddress,
        List<CustomerAddressResponse> addresses,
        boolean active) {
}
