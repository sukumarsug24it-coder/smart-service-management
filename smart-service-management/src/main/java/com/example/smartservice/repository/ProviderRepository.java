package com.example.smartservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.smartservice.entity.Provider;

@Repository
public interface ProviderRepository extends JpaRepository<Provider, Integer> {

    List<Provider> findByNameContainingIgnoreCase(String name);
}