package com.example.order_service.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "delivery_orders")
@Getter
@Setter
@NoArgsConstructor
public class DeliveryOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @NotBlank
    @Column(name = "sender_name", nullable = false)
    private String senderName;

    @NotBlank
    @Column(name = "sender_phone", nullable = false)
    private String senderPhone;

    @NotBlank
    @Column(name = "sender_address", nullable = false, length = 500)
    private String senderAddress;

    @NotBlank
    @Column(name = "receiver_name", nullable = false)
    private String receiverName;

    @NotBlank
    @Column(name = "receiver_phone", nullable = false)
    private String receiverPhone;

    @NotBlank
    @Column(name = "receiver_address", nullable = false, length = 500)
    private String receiverAddress;

    @Column(name = "parcel_description", length = 1000)
    private String parcelDescription;

    @NotNull
    @DecimalMin("0.0")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal weight;

    @Min(0)
    @Column(name = "length_cm")
    private Integer lengthCm;

    @Min(0)
    @Column(name = "width_cm")
    private Integer widthCm;

    @Min(0)
    @Column(name = "height_cm")
    private Integer heightCm;

    @NotNull
    @DecimalMin("0.0")
    @Column(name = "shipping_fee", nullable = false, precision = 15, scale = 2)
    private BigDecimal shippingFee;

    @NotNull
    @DecimalMin("0.0")
    @Column(name = "cod_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal codAmount = BigDecimal.ZERO;

    @NotBlank
    @Column(nullable = false)
    private String status = "NEW";

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
