package com.example.customer_service.dto;

public record CustomerAddressResponse(
        Long id,
        Long customerId,
        String label,
        String addressLine,
        String ward,
        String district,
        String city,
        boolean defaultAddress) {
}
