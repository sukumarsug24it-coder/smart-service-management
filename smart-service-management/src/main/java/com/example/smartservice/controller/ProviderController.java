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

import com.example.smartservice.entity.Provider;
import com.example.smartservice.service.ProviderService;

@RestController
@RequestMapping("/providers")
@CrossOrigin(
    origins = {
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    }
)
public class ProviderController {

    private final ProviderService providerService;

    public ProviderController(ProviderService providerService) {
        this.providerService = providerService;
    }

    @GetMapping
    public List<Provider> getAllProviders() {
        return providerService.getAllProviders();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Provider> getProviderById(
            @PathVariable Integer id) {

        return providerService.getProviderById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Provider> addProvider(
            @RequestBody Provider provider) {

        Provider savedProvider =
                providerService.addProvider(provider);

        return new ResponseEntity<>(
                savedProvider,
                HttpStatus.CREATED
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Provider> updateProvider(
            @PathVariable Integer id,
            @RequestBody Provider provider) {

        Provider updatedProvider =
                providerService.updateProvider(id, provider);

        return ResponseEntity.ok(updatedProvider);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProvider(
            @PathVariable Integer id) {

        providerService.deleteProvider(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public List<Provider> searchProviders(
            @RequestParam String name) {

        return providerService.searchProviders(name);
    }
}