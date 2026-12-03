package com.example.order_service.service;

import com.example.order_service.client.CustomerClient;
import com.example.order_service.dto.CustomerResponse;
import com.example.order_service.dto.DeliveryOrderRequest;
import com.example.order_service.dto.DeliveryOrderResponse;
import com.example.order_service.entity.DeliveryOrder;
import com.example.order_service.exception.BusinessRuleException;
import com.example.order_service.exception.ResourceNotFoundException;
import com.example.order_service.repository.DeliveryOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DeliveryOrderService {
    private final DeliveryOrderRepository repository;
    private final CustomerClient customerClient;

    public DeliveryOrderService(DeliveryOrderRepository repository, CustomerClient customerClient) {
        this.repository = repository;
        this.customerClient = customerClient;
    }

    @Transactional(readOnly = true)
    public List<DeliveryOrderResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public DeliveryOrderResponse getById(Long id) {
        return toResponse(findOrder(id));
    }

    @Transactional
    public DeliveryOrderResponse create(DeliveryOrderRequest request) {
        DeliveryOrder order = new DeliveryOrder();
        applyRequest(order, request);
        if (request.status() == null) {
            order.setStatus("NEW");
        }
        order.setCreatedAt(java.time.LocalDateTime.now());
        return toResponse(repository.save(order));
    }

    @Transactional
    public DeliveryOrderResponse update(Long id, DeliveryOrderRequest request) {
        DeliveryOrder existing = findOrder(id);
        applyRequest(existing, request);
        return toResponse(repository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(findOrder(id));
    }

    private DeliveryOrder findOrder(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn giao hàng: " + id));
    }

    private void applyRequest(DeliveryOrder order, DeliveryOrderRequest request) {
        CustomerResponse customer = customerClient.getById(request.customerId());
        if (!customer.active()) {
            throw new BusinessRuleException("Khách hàng đang bị khóa, không thể tạo đơn giao hàng");
        }
        if (customer.defaultAddress() == null || customer.defaultAddress().isBlank()) {
            throw new BusinessRuleException("Khách hàng chưa có địa chỉ mặc định");
        }

        order.setCustomerId(customer.id());
        order.setSenderName(customer.name());
        order.setSenderPhone(customer.phone());
        order.setSenderAddress(customer.defaultAddress());
        order.setReceiverName(request.receiverName().trim());
        order.setReceiverPhone(request.receiverPhone().trim());
        order.setReceiverAddress(request.receiverAddress().trim());
        order.setParcelDescription(request.parcelDescription());
        order.setWeight(request.weight());
        order.setLengthCm(request.lengthCm());
        order.setWidthCm(request.widthCm());
        order.setHeightCm(request.heightCm());
        order.setShippingFee(request.shippingFee());
        order.setCodAmount(request.codAmount());
        if (request.status() != null) {
            order.setStatus(request.status());
        }
    }

    private DeliveryOrderResponse toResponse(DeliveryOrder order) {
        return new DeliveryOrderResponse(
                order.getId(),
                order.getCustomerId(),
                order.getSenderName(),
                order.getSenderPhone(),
                order.getSenderAddress(),
                order.getReceiverName(),
                order.getReceiverPhone(),
                order.getReceiverAddress(),
                order.getParcelDescription(),
                order.getWeight(),
                order.getLengthCm(),
                order.getWidthCm(),
                order.getHeightCm(),
                order.getShippingFee(),
                order.getCodAmount(),
                order.getStatus(),
                order.getCreatedAt());
    }
}
