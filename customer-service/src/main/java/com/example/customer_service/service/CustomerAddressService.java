package com.example.customer_service.service;

import com.example.customer_service.dto.CustomerAddressCreateRequest;
import com.example.customer_service.dto.CustomerAddressRequest;
import com.example.customer_service.dto.CustomerAddressResponse;
import com.example.customer_service.entity.Customer;
import com.example.customer_service.entity.CustomerAddress;
import com.example.customer_service.exception.ResourceNotFoundException;
import com.example.customer_service.repository.CustomerAddressRepository;
import com.example.customer_service.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerAddressService {
    private final CustomerAddressRepository addressRepository;
    private final CustomerRepository customerRepository;

    public CustomerAddressService(CustomerAddressRepository addressRepository, CustomerRepository customerRepository) {
        this.addressRepository = addressRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerAddressResponse> getAll() {
        return addressRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CustomerAddressResponse getById(Long id) {
        return toResponse(findAddress(id));
    }

    @Transactional
    public CustomerAddressResponse create(CustomerAddressCreateRequest request) {
        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + request.customerId()));
        CustomerAddress address = new CustomerAddress();
        address.setCustomer(customer);
        applyRequest(address, request.address());
        return toResponse(addressRepository.save(address));
    }

    @Transactional
    public CustomerAddressResponse update(Long id, CustomerAddressRequest request) {
        CustomerAddress address = findAddress(id);
        applyRequest(address, request);
        return toResponse(addressRepository.save(address));
    }

    @Transactional
    public void delete(Long id) {
        addressRepository.delete(findAddress(id));
    }

    private CustomerAddress findAddress(Long id) {
        return addressRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy địa chỉ: " + id));
    }

    private void applyRequest(CustomerAddress address, CustomerAddressRequest request) {
        address.setLabel(request.label().trim());
        address.setAddressLine(request.addressLine().trim());
        address.setWard(request.ward().trim());
        address.setDistrict(request.district().trim());
        address.setCity(request.city().trim());
        address.setDefaultAddress(request.defaultAddress());
    }

    private CustomerAddressResponse toResponse(CustomerAddress address) {
        return new CustomerAddressResponse(
                address.getId(),
                address.getCustomer().getId(),
                address.getLabel(),
                address.getAddressLine(),
                address.getWard(),
                address.getDistrict(),
                address.getCity(),
                address.isDefaultAddress());
    }
}
