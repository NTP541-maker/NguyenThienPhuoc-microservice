package com.example.delivery_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Pattern;

public record DeliveryAssignmentRequest(
        @NotNull @Positive Long orderId,
        @NotNull @Positive Long driverId,
        @NotNull @Positive Long vehicleId,
        @NotBlank @Pattern(regexp = "ASSIGNED|IN_PROGRESS|COMPLETED|FAILED") String status,
        String resultNote) {
}
