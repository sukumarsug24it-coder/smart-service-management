package com.example.smartservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.smartservice.entity.Service;

public interface ServiceRepository extends JpaRepository<Service, Integer> {

    List<Service> findByServiceNameContainingIgnoreCase(String serviceName);

}