package com.example.customer_service;

import com.example.customer_service.service.CustomerService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class CustomerServiceApplicationTests {
    @Autowired
    private CustomerService customerService;

    @Test
    void sampleCustomersAreSeededWithAddresses() {
        var customers = customerService.getAll();

        assertThat(customers).hasSize(5);
        assertThat(customers).allSatisfy(customer -> {
            assertThat(customer.addresses()).isNotEmpty();
            assertThat(customer.defaultAddress()).isNotBlank();
        });
    }
}
