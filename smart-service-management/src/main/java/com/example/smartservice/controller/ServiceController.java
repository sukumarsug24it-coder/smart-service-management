package com.example.smartservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.smartservice.entity.Service;
import com.example.smartservice.service.ServiceService;

@RestController
@RequestMapping("/services")
@CrossOrigin(
    origins = {
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    }
)
public class ServiceController {

    private final ServiceService serviceService;

    public ServiceController(ServiceService serviceService) {
        this.serviceService = serviceService;
    }

    // =========================
    // GET ALL SERVICES
    // =========================
    @GetMapping
    public List<Service> getAllServices() {
        return serviceService.getAllServices();
    }

    // =========================
    // GET SERVICE BY ID
    // =========================
    @GetMapping("/{id}")
    public ResponseEntity<Service> getServiceById(
            @PathVariable Integer id) {

        return serviceService.getServiceById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // =========================
    // ADD SERVICE
    // =========================
    @PostMapping
    public ResponseEntity<Service> addService(
            @RequestBody Service service) {

        Service savedService = serviceService.addService(service);

        return new ResponseEntity<>(
                savedService,
                HttpStatus.CREATED
        );
    }

    // =========================
    // UPDATE SERVICE
    // =========================
    @PutMapping("/{id}")
    public ResponseEntity<Service> updateService(
            @PathVariable Integer id,
            @RequestBody Service service) {

        Service updatedService =
                serviceService.updateService(id, service);

        return ResponseEntity.ok(updatedService);
    }

    // =========================
    // DELETE SERVICE
    // =========================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteService(
            @PathVariable Integer id) {

        serviceService.deleteService(id);

        return ResponseEntity.noContent().build();
    }

    // =========================
    // SEARCH SERVICES
    // =========================
    @GetMapping("/search")
    public List<Service> searchServices(
            @RequestParam String serviceName) {

        return serviceService.searchServices(serviceName);
    }
}