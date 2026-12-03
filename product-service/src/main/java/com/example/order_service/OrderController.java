package com.example.order_service;

import com.example.order_service.dto.DeliveryOrderRequest;
import com.example.order_service.dto.DeliveryOrderResponse;
import com.example.order_service.service.DeliveryOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final DeliveryOrderService service;

    public OrderController(DeliveryOrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<DeliveryOrderResponse> getAll() { return service.getAll(); }

    @GetMapping("/{id}")
    public DeliveryOrderResponse getById(@PathVariable Long id) { return service.getById(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DeliveryOrderResponse create(@Valid @RequestBody DeliveryOrderRequest request) { return service.create(request); }

    @PutMapping("/{id}")
    public DeliveryOrderResponse update(@PathVariable Long id, @Valid @RequestBody DeliveryOrderRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
