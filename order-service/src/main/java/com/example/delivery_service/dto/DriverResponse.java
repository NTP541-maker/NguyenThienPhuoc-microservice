package com.example.delivery_service.dto;

public record DriverResponse(
        Long id,
        String name,
        String phone,
        String licenseNumber,
        String status) {
}
