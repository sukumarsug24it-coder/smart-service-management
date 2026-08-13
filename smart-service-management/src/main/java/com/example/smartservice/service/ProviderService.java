package com.example.smartservice.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.smartservice.entity.Provider;
import com.example.smartservice.repository.ProviderRepository;

@Service
public class ProviderService {

    private final ProviderRepository providerRepository;

    public ProviderService(ProviderRepository providerRepository) {
        this.providerRepository = providerRepository;
    }

    // =========================
    // GET ALL PROVIDERS
    // =========================

    public List<Provider> getAllProviders() {
        return providerRepository.findAll();
    }

    // =========================
    // GET PROVIDER BY ID
    // =========================

    public Optional<Provider> getProviderById(Integer id) {
        return providerRepository.findById(id);
    }

    // =========================
    // ADD PROVIDER
    // =========================

    public Provider addProvider(Provider provider) {
        return providerRepository.save(provider);
    }

    // =========================
    // UPDATE PROVIDER
    // =========================

    public Provider updateProvider(Integer id, Provider provider) {

        Provider existingProvider =
                providerRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Provider not found with id: " + id));

        existingProvider.setName(provider.getName());
        existingProvider.setEmail(provider.getEmail());
        existingProvider.setPhone(provider.getPhone());
        existingProvider.setSpecialization(provider.getSpecialization());
        existingProvider.setExperience(provider.getExperience());
        existingProvider.setLocation(provider.getLocation());
        existingProvider.setAvailability(provider.getAvailability());
        existingProvider.setRating(provider.getRating());

        return providerRepository.save(existingProvider);
    }

    // =========================
    // DELETE PROVIDER
    // =========================

    public void deleteProvider(Integer id) {

        if (!providerRepository.existsById(id)) {
            throw new RuntimeException(
                    "Provider not found with id: " + id);
        }

        providerRepository.deleteById(id);
    }

    // =========================
    // SEARCH PROVIDERS
    // =========================

    public List<Provider> searchProviders(String name) {
        return providerRepository.findByNameContainingIgnoreCase(name);
    }
}