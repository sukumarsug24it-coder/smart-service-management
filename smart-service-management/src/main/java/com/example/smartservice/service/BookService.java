package com.example.smartservice.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.smartservice.entity.Book;
import com.example.smartservice.repository.BookRepository;

@Service
public class BookService {

    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    // Add Book
    public Book addBook(Book book) {
        return bookRepository.save(book);
    }

    // View All Books
    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    // View Book by ID
    public Optional<Book> getBookById(Integer id) {
        return bookRepository.findById(id);
    }

    // Update Book
    public Book updateBook(Integer id, Book bookDetails) {

        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));

        book.setTitle(bookDetails.getTitle());
        book.setAuthor(bookDetails.getAuthor());
        book.setCategory(bookDetails.getCategory());
        book.setPrice(bookDetails.getPrice());

        return bookRepository.save(book);
    }

    // Delete Book
    public void deleteBook(Integer id) {
        bookRepository.deleteById(id);
    }

    // Search Book
    public List<Book> searchBooks(String title) {
        return bookRepository.findByTitleContainingIgnoreCase(title);
    }
}