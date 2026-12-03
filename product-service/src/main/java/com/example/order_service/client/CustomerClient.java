package com.example.order_service.client;

import com.example.order_service.dto.CustomerResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class CustomerClient {
    private final RestClient restClient;

    public CustomerClient(RestClient.Builder builder,
                          @Value("${services.customer.url}") String customerServiceUrl) {
        this.restClient = builder.baseUrl(customerServiceUrl).build();
    }

    public CustomerResponse getById(Long customerId) {
        return restClient.get()
                .uri("/api/customers/{id}", customerId)
                .retrieve()
                .body(CustomerResponse.class);
    }
}
