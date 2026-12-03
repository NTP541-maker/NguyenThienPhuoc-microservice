package com.example.customer_service.config;

import com.example.customer_service.entity.Customer;
import com.example.customer_service.entity.CustomerAddress;
import com.example.customer_service.repository.CustomerRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SampleDataConfig {
    @Bean
    CommandLineRunner seedCustomers(CustomerRepository repository) {
        return args -> {
            if (repository.count() > 0) return;

            addCustomer(repository, "Nguyễn Minh Anh", "0901000001", "minhanh@example.com", "12 Nguyễn Huệ", "Bến Nghé", "Quận 1", "TP. Hồ Chí Minh");
            addCustomer(repository, "Trần Quốc Bảo", "0901000002", "quocbao@example.com", "25 Lê Lợi", "Bến Thành", "Quận 1", "TP. Hồ Chí Minh");
            addCustomer(repository, "Lê Thu Hà", "0901000003", "thuha@example.com", "18 Trần Phú", "Phường 4", "Quận 5", "TP. Hồ Chí Minh");
            addCustomer(repository, "Phạm Gia Huy", "0901000004", "giahuy@example.com", "90 Cầu Giấy", "Dịch Vọng", "Cầu Giấy", "Hà Nội");
            addCustomer(repository, "Võ Ngọc Lan", "0901000005", "ngoclan@example.com", "37 Nguyễn Văn Linh", "Hòa Thuận Tây", "Hải Châu", "Đà Nẵng");
        };
    }

    private void addCustomer(CustomerRepository repository, String name, String phone, String email,
                             String addressLine, String ward, String district, String city) {
        Customer customer = new Customer();
        customer.setName(name);
        customer.setPhone(phone);
        customer.setEmail(email);
        customer.setActive(true);

        CustomerAddress address = new CustomerAddress();
        address.setLabel("Địa chỉ mặc định");
        address.setAddressLine(addressLine);
        address.setWard(ward);
        address.setDistrict(district);
        address.setCity(city);
        address.setDefaultAddress(true);
        customer.addAddress(address);
        repository.save(customer);
    }
}
