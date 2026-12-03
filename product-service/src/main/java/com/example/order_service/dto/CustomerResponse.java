package com.example.order_service.dto;

public record CustomerResponse(
        Long id,
        String name,
        String phone,
        String email,
        String defaultAddress,
        boolean active) {
}
