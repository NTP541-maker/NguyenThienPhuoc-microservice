package com.example.order_service;

import com.example.order_service.client.CustomerClient;
import com.example.order_service.dto.CustomerResponse;
import com.example.order_service.dto.DeliveryOrderRequest;
import com.example.order_service.dto.DeliveryOrderResponse;
import com.example.order_service.exception.BusinessRuleException;
import com.example.order_service.repository.DeliveryOrderRepository;
import com.example.order_service.service.DeliveryOrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@SpringBootTest
class OrderServiceApplicationTests {
    @Autowired
    private DeliveryOrderService deliveryOrderService;

    @Autowired
    private DeliveryOrderRepository deliveryOrderRepository;

    @MockitoBean
    private CustomerClient customerClient;

    @BeforeEach
    void clearOrders() {
        deliveryOrderRepository.deleteAll();
    }

    @Test
    void createOrderValidatesCustomerAndStoresSenderSnapshot() {
        when(customerClient.getById(7L)).thenReturn(new CustomerResponse(
                7L, "Nguyễn An", "0901000007", "an@example.com",
                "12 Đường A, Phường 1, Quận 1, TP.HCM", true));

        DeliveryOrderResponse created = deliveryOrderService.create(new DeliveryOrderRequest(
                7L, "Trần Bình", "0902000007", "25 Đường B, Quận 3",
                "Hồ sơ", new BigDecimal("1.5"), 20, 10, 5,
                new BigDecimal("35000"), new BigDecimal("150000"), null));

        assertThat(created.id()).isNotNull();
        assertThat(created.customerId()).isEqualTo(7L);
        assertThat(created.senderName()).isEqualTo("Nguyễn An");
        assertThat(created.senderAddress()).contains("Quận 1");
        assertThat(created.status()).isEqualTo("NEW");
        assertThat(deliveryOrderRepository.count()).isEqualTo(1);
    }

    @Test
    void createOrderRejectsInactiveCustomer() {
        when(customerClient.getById(8L)).thenReturn(new CustomerResponse(
                8L, "Khách hàng khóa", "0901000008", null, "Địa chỉ", false));

        assertThatThrownBy(() -> deliveryOrderService.create(new DeliveryOrderRequest(
                8L, "Người nhận", "0902000008", "Địa chỉ nhận",
                null, BigDecimal.ONE, null, null, null,
                BigDecimal.ZERO, BigDecimal.ZERO, null)))
                .isInstanceOf(BusinessRuleException.class)
                .hasMessageContaining("đang bị khóa");
        assertThat(deliveryOrderRepository.count()).isZero();
    }
}
