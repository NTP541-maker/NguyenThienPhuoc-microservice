package com.example.delivery_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DriverRequest(
        @NotBlank(message = "Tên tài xế không được để trống")
        @Size(max = 150)
        String name,
        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^[0-9+() -]{8,20}$", message = "Số điện thoại không hợp lệ")
        String phone,
        @NotBlank(message = "Số giấy phép không được để trống")
        @Size(max = 100)
        String licenseNumber,
        @Pattern(regexp = "AVAILABLE|BUSY|UNAVAILABLE", message = "Trạng thái tài xế không hợp lệ")
        String status) {
}
