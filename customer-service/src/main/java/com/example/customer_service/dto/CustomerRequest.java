package com.example.customer_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CustomerRequest(
        @NotBlank(message = "Họ tên không được để trống")
        @Size(max = 150)
        String name,
        @NotBlank(message = "Số điện thoại không được để trống")
        @Pattern(regexp = "^[0-9+() -]{8,20}$", message = "Số điện thoại không hợp lệ")
        String phone,
        @Email(message = "Email không hợp lệ")
        @Size(max = 180)
        String email,
        @NotEmpty(message = "Khách hàng cần có ít nhất một địa chỉ")
        List<@Valid CustomerAddressRequest> addresses,
        Boolean active) {
}
