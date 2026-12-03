package com.example.customer_service.service;

import com.example.customer_service.dto.CustomerAddressRequest;
import com.example.customer_service.dto.CustomerAddressResponse;
import com.example.customer_service.dto.CustomerRequest;
import com.example.customer_service.dto.CustomerResponse;
import com.example.customer_service.entity.Customer;
import com.example.customer_service.entity.CustomerAddress;
import com.example.customer_service.exception.ResourceNotFoundException;
import com.example.customer_service.repository.CustomerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
public class CustomerService {
    private final CustomerRepository repository;

    public CustomerService(CustomerRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CustomerResponse> getAll() {
        return repository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CustomerResponse getById(Long id) {
        return toResponse(findCustomer(id));
    }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        Customer customer = new Customer();
        applyRequest(customer, request);
        return toResponse(repository.save(customer));
    }

    @Transactional
    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer customer = findCustomer(id);
        applyRequest(customer, request);
        return toResponse(repository.save(customer));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(findCustomer(id));
    }

    private Customer findCustomer(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khách hàng: " + id));
    }

    private void applyRequest(Customer customer, CustomerRequest request) {
        customer.setName(request.name().trim());
        customer.setPhone(request.phone().trim());
        customer.setEmail(request.email() == null || request.email().isBlank() ? null : request.email().trim());
        customer.setActive(request.active() == null || request.active());
        customer.getAddresses().clear();
        for (CustomerAddressRequest addressRequest : request.addresses()) {
            customer.addAddress(toEntity(addressRequest));
        }
        if (customer.getAddresses().stream().noneMatch(CustomerAddress::isDefaultAddress)) {
            customer.getAddresses().get(0).setDefaultAddress(true);
        }
    }

    private CustomerAddress toEntity(CustomerAddressRequest request) {
        CustomerAddress address = new CustomerAddress();
        address.setLabel(request.label().trim());
        address.setAddressLine(request.addressLine().trim());
        address.setWard(request.ward().trim());
        address.setDistrict(request.district().trim());
        address.setCity(request.city().trim());
        address.setDefaultAddress(request.defaultAddress());
        return address;
    }

    private CustomerResponse toResponse(Customer customer) {
        List<CustomerAddressResponse> addresses = customer.getAddresses().stream()
                .sorted(Comparator.comparing(CustomerAddress::isDefaultAddress).reversed())
                .map(address -> new CustomerAddressResponse(
                        address.getId(),
                        customer.getId(),
                        address.getLabel(),
                        address.getAddressLine(),
                        address.getWard(),
                        address.getDistrict(),
                        address.getCity(),
                        address.isDefaultAddress()))
                .toList();
        String defaultAddress = addresses.stream()
                .filter(CustomerAddressResponse::defaultAddress)
                .findFirst()
                .map(address -> String.join(", ", address.addressLine(), address.ward(), address.district(), address.city()))
                .orElse("");
        return new CustomerResponse(
                customer.getId(),
                customer.getName(),
                customer.getPhone(),
                customer.getEmail(),
                defaultAddress,
                addresses,
                customer.isActive());
    }
}
