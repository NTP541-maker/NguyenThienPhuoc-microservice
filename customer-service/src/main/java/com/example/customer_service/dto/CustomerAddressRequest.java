package com.example.customer_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CustomerAddressRequest(
        @NotBlank(message = "Tên địa chỉ không được để trống")
        @Size(max = 50)
        String label,
        @NotBlank(message = "Địa chỉ cụ thể không được để trống")
        @Size(max = 500)
        String addressLine,
        @NotBlank(message = "Phường/xã không được để trống")
        @Size(max = 100)
        String ward,
        @NotBlank(message = "Quận/huyện không được để trống")
        @Size(max = 100)
        String district,
        @NotBlank(message = "Tỉnh/thành không được để trống")
        @Size(max = 100)
        String city,
        boolean defaultAddress) {
}
