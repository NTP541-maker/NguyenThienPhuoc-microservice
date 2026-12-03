package com.example.delivery_service.service;

import com.example.delivery_service.entity.DeliveryAssignment;
import com.example.delivery_service.entity.Driver;
import com.example.delivery_service.entity.Vehicle;
import com.example.delivery_service.dto.DeliveryAssignmentRequest;
import com.example.delivery_service.dto.DeliveryAssignmentResponse;
import com.example.delivery_service.dto.DriverResponse;
import com.example.delivery_service.dto.VehicleResponse;
import com.example.delivery_service.exception.ResourceNotFoundException;
import com.example.delivery_service.repository.DeliveryAssignmentRepository;
import com.example.delivery_service.repository.DriverRepository;
import com.example.delivery_service.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DeliveryAssignmentService {
    private final DeliveryAssignmentRepository repository;
    private final DriverRepository driverRepository;
    private final VehicleRepository vehicleRepository;

    public DeliveryAssignmentService(DeliveryAssignmentRepository repository,
                                     DriverRepository driverRepository,
                                     VehicleRepository vehicleRepository) {
        this.repository = repository;
        this.driverRepository = driverRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @Transactional(readOnly = true)
    public List<DeliveryAssignmentResponse> getAll() { return repository.findAll().stream().map(this::toResponse).toList(); }

    @Transactional(readOnly = true)
    public DeliveryAssignmentResponse getById(Long id) { return toResponse(findAssignment(id)); }

    @Transactional
    public DeliveryAssignmentResponse create(DeliveryAssignmentRequest request) {
        DeliveryAssignment assignment = new DeliveryAssignment();
        applyRequest(assignment, request);
        return toResponse(repository.save(assignment));
    }

    @Transactional
    public DeliveryAssignmentResponse update(Long id, DeliveryAssignmentRequest request) {
        DeliveryAssignment existing = findAssignment(id);
        applyRequest(existing, request);
        return toResponse(repository.save(existing));
    }

    @Transactional
    public void delete(Long id) { repository.delete(findAssignment(id)); }

    private DeliveryAssignment findAssignment(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery assignment not found: " + id));
    }

    private void applyRequest(DeliveryAssignment assignment, DeliveryAssignmentRequest request) {
        Driver driver = driverRepository.findById(request.driverId())
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found: " + request.driverId()));
        Vehicle vehicle = vehicleRepository.findById(request.vehicleId())
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + request.vehicleId()));

        assignment.setOrderId(request.orderId());
        assignment.setDriver(driver);
        assignment.setVehicle(vehicle);
        assignment.setStatus(request.status());
        assignment.setResultNote(request.resultNote());
        if (assignment.getAssignedAt() == null) {
            assignment.setAssignedAt(java.time.LocalDateTime.now());
        }
    }

    private DeliveryAssignmentResponse toResponse(DeliveryAssignment assignment) {
        Driver driver = assignment.getDriver();
        Vehicle vehicle = assignment.getVehicle();
        return new DeliveryAssignmentResponse(
                assignment.getId(),
                assignment.getOrderId(),
                new DriverResponse(driver.getId(), driver.getName(), driver.getPhone(),
                        driver.getLicenseNumber(), driver.getStatus()),
                new VehicleResponse(vehicle.getId(), vehicle.getPlateNumber(), vehicle.getType(),
                        vehicle.getCapacityKg(), vehicle.getStatus()),
                assignment.getStatus(),
                assignment.getAssignedAt(),
                assignment.getResultNote());
    }
}
