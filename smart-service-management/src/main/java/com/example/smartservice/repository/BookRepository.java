package com.example.smartservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.smartservice.entity.Book;

public interface BookRepository extends JpaRepository<Book, Integer> {

    List<Book> findByTitleContainingIgnoreCase(String title);
}