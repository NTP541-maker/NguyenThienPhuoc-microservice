package com.example.order_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record DeliveryOrderRequest(
        @NotNull(message = "Khách hàng không được để trống")
        @Positive(message = "Mã khách hàng phải lớn hơn 0")
        Long customerId,
        @NotBlank(message = "Tên người nhận không được để trống")
        @Size(max = 150)
        String receiverName,
        @NotBlank(message = "Số điện thoại người nhận không được để trống")
        @Pattern(regexp = "^[0-9+() -]{8,20}$", message = "Số điện thoại người nhận không hợp lệ")
        String receiverPhone,
        @NotBlank(message = "Địa chỉ người nhận không được để trống")
        @Size(max = 500)
        String receiverAddress,
        @Size(max = 1000)
        String parcelDescription,
        @NotNull(message = "Khối lượng không được để trống")
        @DecimalMin(value = "0.01", message = "Khối lượng phải lớn hơn 0")
        BigDecimal weight,
        @PositiveOrZero(message = "Chiều dài không được âm")
        Integer lengthCm,
        @PositiveOrZero(message = "Chiều rộng không được âm")
        Integer widthCm,
        @PositiveOrZero(message = "Chiều cao không được âm")
        Integer heightCm,
        @NotNull(message = "Cước vận chuyển không được để trống")
        @DecimalMin(value = "0.0", message = "Cước vận chuyển không được âm")
        BigDecimal shippingFee,
        @NotNull(message = "Tiền COD không được để trống")
        @DecimalMin(value = "0.0", message = "Tiền COD không được âm")
        BigDecimal codAmount,
        @Pattern(regexp = "NEW|CONFIRMED|PICKUP_PENDING|PICKED_UP|IN_TRANSIT|DELIVERING|DELIVERED|FAILED|RETURNING|CANCELLED",
                message = "Trạng thái đơn hàng không hợp lệ")
        String status) {
}
