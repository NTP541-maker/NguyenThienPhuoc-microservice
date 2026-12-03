package com.example.delivery_service.config;

import com.example.delivery_service.entity.Driver;
import com.example.delivery_service.entity.Vehicle;
import com.example.delivery_service.repository.DriverRepository;
import com.example.delivery_service.repository.VehicleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class SampleDataConfig {
    @Bean
    CommandLineRunner seedFleet(DriverRepository drivers, VehicleRepository vehicles) {
        return args -> {
            if (drivers.count() == 0) {
                addDriver(drivers, "Nguyễn Văn Nam", "0912000001", "GPLX-A1-0001");
                addDriver(drivers, "Trần Minh Khoa", "0912000002", "GPLX-A1-0002");
                addDriver(drivers, "Lê Quốc Đạt", "0912000003", "GPLX-B2-0003");
                addDriver(drivers, "Phạm Anh Tuấn", "0912000004", "GPLX-B2-0004");
                addDriver(drivers, "Võ Thanh Tùng", "0912000005", "GPLX-C-0005");
            }
            if (vehicles.count() == 0) {
                addVehicle(vehicles, "59-A1 10001", "Xe máy", "30");
                addVehicle(vehicles, "59-A1 10002", "Xe máy", "35");
                addVehicle(vehicles, "51D-20001", "Xe van", "800");
                addVehicle(vehicles, "51C-30001", "Xe tải", "2500");
                addVehicle(vehicles, "43A-40001", "Xe đạp", "15");
            }
        };
    }

    private void addDriver(DriverRepository repository, String name, String phone, String license) {
        Driver driver = new Driver();
        driver.setName(name);
        driver.setPhone(phone);
        driver.setLicenseNumber(license);
        driver.setStatus("AVAILABLE");
        repository.save(driver);
    }

    private void addVehicle(VehicleRepository repository, String plate, String type, String capacity) {
        Vehicle vehicle = new Vehicle();
        vehicle.setPlateNumber(plate);
        vehicle.setType(type);
        vehicle.setCapacityKg(new BigDecimal(capacity));
        vehicle.setStatus("AVAILABLE");
        repository.save(vehicle);
    }
}
