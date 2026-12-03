package com.example.delivery_service;

import com.example.delivery_service.dto.DeliveryAssignmentRequest;
import com.example.delivery_service.dto.DeliveryAssignmentResponse;
import com.example.delivery_service.dto.DriverRequest;
import com.example.delivery_service.dto.DriverResponse;
import com.example.delivery_service.dto.VehicleRequest;
import com.example.delivery_service.dto.VehicleResponse;
import com.example.delivery_service.service.DeliveryAssignmentService;
import com.example.delivery_service.service.DriverService;
import com.example.delivery_service.service.VehicleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class DeliveryController {
    private final DriverService drivers;
    private final VehicleService vehicles;
    private final DeliveryAssignmentService assignments;

    public DeliveryController(DriverService drivers, VehicleService vehicles,
                              DeliveryAssignmentService assignments) {
        this.drivers = drivers;
        this.vehicles = vehicles;
        this.assignments = assignments;
    }

    @GetMapping("/drivers")
    public List<DriverResponse> getDrivers() { return drivers.getAll(); }
    @GetMapping("/drivers/{id}")
    public DriverResponse getDriver(@PathVariable Long id) { return drivers.getById(id); }
    @PostMapping("/drivers")
    @ResponseStatus(HttpStatus.CREATED)
    public DriverResponse createDriver(@Valid @RequestBody DriverRequest driver) { return drivers.create(driver); }
    @PutMapping("/drivers/{id}")
    public DriverResponse updateDriver(@PathVariable Long id, @Valid @RequestBody DriverRequest driver) { return drivers.update(id, driver); }
    @DeleteMapping("/drivers/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDriver(@PathVariable Long id) { drivers.delete(id); }

    @GetMapping("/vehicles")
    public List<VehicleResponse> getVehicles() { return vehicles.getAll(); }
    @GetMapping("/vehicles/{id}")
    public VehicleResponse getVehicle(@PathVariable Long id) { return vehicles.getById(id); }
    @PostMapping("/vehicles")
    @ResponseStatus(HttpStatus.CREATED)
    public VehicleResponse createVehicle(@Valid @RequestBody VehicleRequest vehicle) { return vehicles.create(vehicle); }
    @PutMapping("/vehicles/{id}")
    public VehicleResponse updateVehicle(@PathVariable Long id, @Valid @RequestBody VehicleRequest vehicle) { return vehicles.update(id, vehicle); }
    @DeleteMapping("/vehicles/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVehicle(@PathVariable Long id) { vehicles.delete(id); }

    @GetMapping("/assignments")
    public List<DeliveryAssignmentResponse> getAssignments() { return assignments.getAll(); }
    @GetMapping("/assignments/{id}")
    public DeliveryAssignmentResponse getAssignment(@PathVariable Long id) { return assignments.getById(id); }
    @PostMapping("/assignments")
    @ResponseStatus(HttpStatus.CREATED)
    public DeliveryAssignmentResponse createAssignment(@Valid @RequestBody DeliveryAssignmentRequest assignment) { return assignments.create(assignment); }
    @PutMapping("/assignments/{id}")
    public DeliveryAssignmentResponse updateAssignment(@PathVariable Long id, @Valid @RequestBody DeliveryAssignmentRequest assignment) { return assignments.update(id, assignment); }
    @DeleteMapping("/assignments/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAssignment(@PathVariable Long id) { assignments.delete(id); }
}
