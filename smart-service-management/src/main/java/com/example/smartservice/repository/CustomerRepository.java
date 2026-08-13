package com.example.smartservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.smartservice.entity.Customer;

@Repository
public interface CustomerRepository
        extends JpaRepository<Customer, Integer> {

    List<Customer> findByNameContainingIgnoreCase(String name);
}