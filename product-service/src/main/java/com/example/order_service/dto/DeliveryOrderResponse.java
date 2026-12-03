package com.example.order_service.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DeliveryOrderResponse(
        Long id,
        Long customerId,
        String senderName,
        String senderPhone,
        String senderAddress,
        String receiverName,
        String receiverPhone,
        String receiverAddress,
        String parcelDescription,
        BigDecimal weight,
        Integer lengthCm,
        Integer widthCm,
        Integer heightCm,
        BigDecimal shippingFee,
        BigDecimal codAmount,
        String status,
        LocalDateTime createdAt) {
}
