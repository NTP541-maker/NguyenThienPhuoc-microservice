package com.example.delivery_service.service;

import com.example.delivery_service.entity.Vehicle;
import com.example.delivery_service.dto.VehicleRequest;
import com.example.delivery_service.dto.VehicleResponse;
import com.example.delivery_service.exception.ResourceNotFoundException;
import com.example.delivery_service.repository.VehicleRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VehicleService {
    private final VehicleRepository repository;
    public VehicleService(VehicleRepository repository) { this.repository = repository; }
    public List<VehicleResponse> getAll() { return repository.findAll().stream().map(this::toResponse).toList(); }
    public VehicleResponse getById(Long id) { return toResponse(findVehicle(id)); }
    public VehicleResponse create(VehicleRequest request) {
        Vehicle vehicle = new Vehicle();
        applyRequest(vehicle, request);
        return toResponse(repository.save(vehicle));
    }
    public VehicleResponse update(Long id, VehicleRequest request) {
        Vehicle existing = findVehicle(id);
        applyRequest(existing, request);
        return toResponse(repository.save(existing));
    }
    public void delete(Long id) { repository.delete(findVehicle(id)); }

    private Vehicle findVehicle(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Vehicle not found: " + id));
    }

    private void applyRequest(Vehicle vehicle, VehicleRequest request) {
        vehicle.setPlateNumber(request.plateNumber());
        vehicle.setType(request.type());
        vehicle.setCapacityKg(request.capacityKg());
        if (request.status() != null) vehicle.setStatus(request.status());
    }

    private VehicleResponse toResponse(Vehicle vehicle) {
        return new VehicleResponse(vehicle.getId(), vehicle.getPlateNumber(),
                vehicle.getType(), vehicle.getCapacityKg(), vehicle.getStatus());
    }
}
