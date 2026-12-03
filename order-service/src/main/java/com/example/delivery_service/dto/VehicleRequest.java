package com.example.delivery_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record VehicleRequest(
        @NotBlank(message = "Biển số xe không được để trống")
        @Size(max = 30)
        String plateNumber,
        @NotBlank(message = "Loại phương tiện không được để trống")
        @Pattern(regexp = "Xe máy|Xe van|Xe tải|Xe đạp", message = "Loại phương tiện không hợp lệ")
        String type,
        @NotNull(message = "Tải trọng không được để trống")
        @DecimalMin(value = "0.1", message = "Tải trọng phải lớn hơn 0")
        BigDecimal capacityKg,
        @Pattern(regexp = "AVAILABLE|BUSY|UNAVAILABLE", message = "Trạng thái phương tiện không hợp lệ")
        String status) {
}
