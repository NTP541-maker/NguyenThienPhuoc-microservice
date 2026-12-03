package com.example.delivery_service.dto;

import java.time.LocalDateTime;

public record DeliveryAssignmentResponse(
        Long id,
        Long orderId,
        DriverResponse driver,
        VehicleResponse vehicle,
        String status,
        LocalDateTime assignedAt,
        String resultNote) {
}
