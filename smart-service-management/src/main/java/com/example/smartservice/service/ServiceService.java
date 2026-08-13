package com.example.smartservice.service;

import java.util.List;
import java.util.Optional;

import com.example.smartservice.entity.Service;
import com.example.smartservice.repository.ServiceRepository;

@org.springframework.stereotype.Service
public class ServiceService {

    private final ServiceRepository serviceRepository;

    public ServiceService(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    // 1. Add Service
    public Service addService(Service service) {
        return serviceRepository.save(service);
    }

    // 2. View All Services
    public List<Service> getAllServices() {
        return serviceRepository.findAll();
    }

    // 3. View Service by ID
    public Optional<Service> getServiceById(Integer id) {
        return serviceRepository.findById(id);
    }

    // 4. Update Service
    public Service updateService(Integer id, Service serviceDetails) {

        Service service = serviceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Service not found"));

        service.setServiceName(serviceDetails.getServiceName());
        service.setCategory(serviceDetails.getCategory());
        service.setDescription(serviceDetails.getDescription());
        service.setProvider(serviceDetails.getProvider());
        service.setPrice(serviceDetails.getPrice());
        service.setStatus(serviceDetails.getStatus());

        return serviceRepository.save(service);
    }

    // 5. Delete Service
    public void deleteService(Integer id) {
        serviceRepository.deleteById(id);
    }

    // 6. Search Service
    public List<Service> searchServices(String serviceName) {
        return serviceRepository
                .findByServiceNameContainingIgnoreCase(serviceName);
    }
}