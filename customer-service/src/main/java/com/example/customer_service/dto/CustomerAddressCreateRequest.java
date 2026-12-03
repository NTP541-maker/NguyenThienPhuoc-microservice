package com.example.customer_service.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.Valid;

public record CustomerAddressCreateRequest(
        @NotNull Long customerId,
        @NotNull @Valid CustomerAddressRequest address) {
}
