package com.example.delivery_service.dto;

import java.math.BigDecimal;

public record VehicleResponse(
        Long id,
        String plateNumber,
        String type,
        BigDecimal capacityKg,
        String status) {
}
