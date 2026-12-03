package com.example.delivery_service.service;

import com.example.delivery_service.entity.Driver;
import com.example.delivery_service.dto.DriverRequest;
import com.example.delivery_service.dto.DriverResponse;
import com.example.delivery_service.exception.ResourceNotFoundException;
import com.example.delivery_service.repository.DriverRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DriverService {
    private final DriverRepository repository;
    public DriverService(DriverRepository repository) { this.repository = repository; }
    public List<DriverResponse> getAll() { return repository.findAll().stream().map(this::toResponse).toList(); }
    public DriverResponse getById(Long id) { return toResponse(findDriver(id)); }
    public DriverResponse create(DriverRequest request) {
        Driver driver = new Driver();
        applyRequest(driver, request);
        return toResponse(repository.save(driver));
    }
    public DriverResponse update(Long id, DriverRequest request) {
        Driver existing = findDriver(id);
        applyRequest(existing, request);
        return toResponse(repository.save(existing));
    }
    public void delete(Long id) { repository.delete(findDriver(id)); }

    private Driver findDriver(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Driver not found: " + id));
    }

    private void applyRequest(Driver existing, DriverRequest request) {
        existing.setName(request.name());
        existing.setPhone(request.phone());
        existing.setLicenseNumber(request.licenseNumber());
        if (request.status() != null) existing.setStatus(request.status());
    }

    private DriverResponse toResponse(Driver driver) {
        return new DriverResponse(driver.getId(), driver.getName(), driver.getPhone(),
                driver.getLicenseNumber(), driver.getStatus());
    }
}
