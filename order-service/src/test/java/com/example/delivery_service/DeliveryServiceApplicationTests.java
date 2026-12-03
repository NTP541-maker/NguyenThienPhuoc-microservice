package com.example.delivery_service;

import com.example.delivery_service.repository.DriverRepository;
import com.example.delivery_service.repository.VehicleRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class DeliveryServiceApplicationTests {
    @Autowired
    private DriverRepository driverRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @Test
    void sampleFleetIsSeeded() {
        assertThat(driverRepository.count()).isEqualTo(5);
        assertThat(vehicleRepository.count()).isEqualTo(5);
    }
}
