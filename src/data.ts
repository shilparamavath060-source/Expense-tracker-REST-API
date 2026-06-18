/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Step, Category, Transaction, User } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 1, name: 'Salary', type: 'INCOME', color: '#10B981' }, // emerald
  { id: 2, name: 'Freelance', type: 'INCOME', color: '#3B82F6' }, // blue
  { id: 3, name: 'Food & Dining', type: 'EXPENSE', color: '#EF4444' }, // red
  { id: 4, name: 'Rent', type: 'EXPENSE', color: '#F59E0B' }, // amber
  { id: 5, name: 'Transportation', type: 'EXPENSE', color: '#8B5CF6' }, // violet
  { id: 6, name: 'Entertainment', type: 'EXPENSE', color: '#EC4899' }, // pink
];

export const INITIAL_USERS: User[] = [
  { id: 1, username: 'student_coder', email: 'student@university.edu' },
  { id: 2, username: 'alex_green', email: 'alex@finance.com' },
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    amount: 3200,
    description: 'Monthly Software Engineer Salary',
    type: 'INCOME',
    categoryId: 1,
    date: '2026-06-01',
    userId: 1,
  },
  {
    id: 2,
    amount: 450,
    description: 'Frontend Freelance Gig payment',
    type: 'INCOME',
    categoryId: 2,
    date: '2026-06-10',
    userId: 1,
  },
  {
    id: 3,
    amount: 42.50,
    description: 'Sushi dinner with study group',
    type: 'EXPENSE',
    categoryId: 3,
    date: '2026-06-12',
    userId: 1,
  },
  {
    id: 4,
    amount: 1200.00,
    description: 'Monthly Apartment Utilities & Rent',
    type: 'EXPENSE',
    categoryId: 4,
    date: '2026-06-02',
    userId: 1,
  },
  {
    id: 5,
    amount: 15.75,
    description: 'Train ticket to campus',
    type: 'EXPENSE',
    categoryId: 5,
    date: '2026-06-14',
    userId: 1,
  },
  {
    id: 6,
    amount: 8.99,
    description: 'Coffee and bagel pre-exam',
    type: 'EXPENSE',
    categoryId: 3,
    date: '2026-06-15',
    userId: 1,
  },
  {
    id: 7,
    amount: 15.00,
    description: 'Movie ticket',
    type: 'EXPENSE',
    categoryId: 6,
    date: '2026-06-16',
    userId: 1,
  },
  {
    id: 8,
    amount: 120.00,
    description: 'Weekly grocery restock',
    type: 'EXPENSE',
    categoryId: 3,
    date: '2026-06-17',
    userId: 1,
  },
];

export const STEPS_DATA: Step[] = [
  {
    id: 1,
    title: 'Plan Features & Data',
    shortDesc: 'Design the database and plan user, category, and transactions models.',
    details: 'Before diving into code, we model the Relational Database tables and associations. Our database needs three core entities: User (one-to-many with Transactions), Category (one-to-many with Transactions), and Transaction itself which maps amounts to types.',
    badge: 'Database Plan',
    objectives: [
      'Draw the Entity Relationship Diagram (ERD).',
      'Choose database field types (e.g., BIGINT, VARCHAR, DECIMAL, TIMESTAMP).',
      'Map foreign key references and constraints.'
    ],
    tips: [
      'Store transaction values as DECIMAL or BigDecimal (Java) to prevent IEEE-754 floating-point errors.',
      'Establish soft-deletes or cascade constraints to handle database cleanup cleanly.'
    ],
    codeFiles: [
      {
        name: 'Database ERD Map',
        language: 'sql',
        filepath: 'schema.sql',
        content: `-- PostgreSQL schema setup representing Step 1 blueprint

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(100) NOT NULL
);

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    type VARCHAR(10) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    color VARCHAR(7) NOT NULL DEFAULT '#CCCCCC'
);

CREATE TABLE transactions (
    id BIGSERIAL PRIMARY KEY,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    description VARCHAR(255),
    type VARCHAR(10) NOT NULL CHECK (type IN ('INCOME', 'EXPENSE')),
    category_id INT REFERENCES categories(id) ON DELETE SET NULL,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL
);
`
      }
    ]
  },
  {
    id: 2,
    title: 'Initialize Spring Boot',
    shortDesc: 'Configure start.spring.io and explore your project dependency tree.',
    details: 'Define the Maven POM configuration. Spring Boot uses starter directories to load Spring Core, Spring Security, Spring Web, Validation, and JPA elements without explicit XML configurations.',
    badge: 'Project Setup',
    objectives: [
      'Visit start.spring.io and select Java 17, Maven Project, and Jar packaging.',
      'Configure groupId "com.student.expensetracker" and dependency modules.',
      'Inspect the pom.xml file to ensure the PostgreSQL and Starter dependencies are correct.'
    ],
    tips: [
      'Use the correct Spring Boot versions (3.x is highly recommended with Java 17+).',
      'Check that Maven loads all plugins correctly so your JVM compiler doesn\'t crash.'
    ],
    codeFiles: [
      {
        name: 'pom.xml',
        language: 'xml',
        filepath: 'pom.xml',
        content: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.3</version>
        <relativePath/>
    </parent>
    <groupId>com.student</groupId>
    <artifactId>expensetracker</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>ExpenseTracker</name>
    <description>Expense Tracker REST API for Students</description>

    <properties>
        <java.version>17</java.version>
    </properties>

    <dependencies>
        <!-- Web Endpoint Framework -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <!-- Relational JPA / Hibernate -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <!-- Validation Constraints -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <!-- Security with JWT -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        <!-- PostgreSQL JDBC Driver -->
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        <!-- Testing Framework -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
`
      }
    ]
  },
  {
    id: 3,
    title: 'Configure PostgreSQL',
    shortDesc: 'Connect Spring Boot to your live database in application.properties.',
    details: 'Set up credentials, hostnames, and ORM strategies. The application.properties allows JPA to configure database dialects and control table generation strategies.',
    badge: 'Database Link',
    objectives: [
      'Ensure a local PostgreSQL server is active.',
      'Specify spring.datasource configuration lines.',
      'Configure ddl-auto auto-generation behaviors to auto-create schema tables during dev.'
    ],
    tips: [
      'Use spring.jpa.hibernate.ddl-auto=update in development to automatically align Java @Entity classes into Postgres tables.',
      'In production environments, switch to tools like Flyway or Liquibase instead of using ddl-auto.'
    ],
    codeFiles: [
      {
        name: 'application.properties',
        language: 'properties',
        filepath: 'src/main/resources/application.properties',
        content: `# Spring Boot Connection properties for PostgreSQL Database
spring.datasource.url=jdbc:postgresql://localhost:5432/expense_db
spring.datasource.username=postgres
spring.datasource.password=secure123
spring.datasource.driver-class-name=org.postgresql.Driver

# JPA Configuration Details
spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

# Server configuration
server.port=8080
`
      }
    ]
  },
  {
    id: 4,
    title: 'Build Entity Classes',
    shortDesc: 'Write Java @Entity objects with Hibernate associations for database mapping.',
    details: 'Build User, Category, and Transaction standard Java Beans. Annotations like @Entity, @Table, @Id, and @ManyToOne describe how JPA maps Java classes into PostgreSQL database rows.',
    badge: 'ORM Models',
    objectives: [
      'Create User.java with @Id column.',
      'Define Category.java with category types enum.',
      'Implement Transaction.java mapping back to Users and Categories via @ManyToOne.'
    ],
    tips: [
      'Avoid returning recursive references in bidirectional structures; use @JsonIgnore properties.',
      'Choose FetchType.LAZY for relational mapping properties to avoid slow N+1 query loops.'
    ],
    codeFiles: [
      {
        name: 'Transaction.java',
        language: 'java',
        filepath: 'src/main/java/com/student/expensetracker/entity/Transaction.java',
        content: `package com.student.expensetracker.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Amount is mandatory")
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
    private BigDecimal amount;

    @NotBlank(message = "Description is required")
    private String description;

    @Enumerated(EnumType.STRING)
    @NotNull(message = "Type must be INCOME or EXPENSE")
    private TransactionType type;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull(message = "Transaction date is mandatory")
    private LocalDate date;

    // Getters, Setters, Constructors
}

enum TransactionType {
    INCOME, EXPENSE
}
`
      },
      {
        name: 'Category.java',
        language: 'java',
        filepath: 'src/main/java/com/student/expensetracker/entity/Category.java',
        content: `package com.student.expensetracker.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "categories")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank(message = "Category name is required")
    private String name;

    @NotBlank(message = "Type represents INCOME/EXPENSE")
    private String type;

    private String color;

    // Standard constructor, getters and setters
}
`
      }
    ]
  },
  {
    id: 5,
    title: 'Establish Repositories',
    shortDesc: 'Extend JpaRepository for automatic database query functions.',
    details: 'Create interface repositories. Spring Boot generates automated SQL handlers at compile-time for declarations matching findByUserId, findByCategoryType, and custom JPQL queries.',
    badge: 'JPA Repositories',
    objectives: [
      'Create UserRepository interface classes.',
      'Extend JpaRepository with TransactionRepository to query transaction rows by date ranges.',
      'Create custom query wrappers using @Query Annotation and Spring Keywords.'
    ],
    tips: [
      'Ensure the generic arguments in extended classes accurately fit: JpaRepository<EntityClass, ID_Type>.',
      'We use Pageable wrappers here to activate PostgreSQL indexing during lists.'
    ],
    codeFiles: [
      {
        name: 'TransactionRepository.java',
        language: 'java',
        filepath: 'src/main/java/com/student/expensetracker/repository/TransactionRepository.java',
        content: `package com.student.expensetracker.repository;

import com.student.expensetracker.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // Automatically generates SELECT * FROM transactions WHERE user_id = ?
    List<Transaction> findByUserIdOrderByDateDesc(Long userId);

    // Filter by userid class and custom category selection
    List<Transaction> findByUserIdAndCategoryId(Long userId, Integer categoryId);

    // Fetch and aggregate sums for custom period reporting
    @Query("SELECT SUM(t.amount) FROM Transaction t WHERE t.user.id = :userId AND t.type = :type " +
           "AND t.date >= :startDate AND t.date <= :endDate")
    java.math.BigDecimal calculateTotalInPeriod(
            @Param("userId") Long userId,
            @Param("type") String type,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
`
      }
    ]
  },
  {
    id: 6,
    title: 'Deploy Services',
    shortDesc: 'Write transaction rules, balances, and data processing routines.',
    details: 'Build logical modules separate from internet routing logic. Service classes process user requests, handle authentication lookups, and combine repository queries inside transactional operations.',
    badge: 'Service Logic',
    objectives: [
      'Create TransactionService handling entity lookups.',
      'Validate that transactions are only created when categorizations match user bounds.',
      'Include sum methodologies to isolate records by monthly constraints.'
    ],
    tips: [
      'Write @Transactional on service operations that edit the database, allowing immediate rollbacks if errors occur.'
    ],
    codeFiles: [
      {
        name: 'TransactionService.java',
        language: 'java',
        filepath: 'src/main/java/com/student/expensetracker/service/TransactionService.java',
        content: `package com.student.expensetracker.service;

import com.student.expensetracker.entity.Transaction;
import com.student.expensetracker.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class TransactionService {

    @Autowired
    private TransactionRepository transactionRepository;

    @Transactional(readOnly = true)
    public List<Transaction> getUserTransactions(Long userId) {
        return transactionRepository.findByUserIdOrderByDateDesc(userId);
    }

    @Transactional
    public Transaction createTransaction(Transaction transaction) {
        // Enforce extra business constraint logic here
        if (transaction.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
        return transactionRepository.save(transaction);
    }

    @Transactional
    public void deleteTransaction(Long id, Long userId) {
        Transaction tx = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
        if (!tx.getUser().getId().equals(userId)) {
            throw new SecurityException("Unauthorized delete transaction access");
        }
        transactionRepository.delete(tx);
    }
}
`
      }
    ]
  },
  {
    id: 7,
    title: 'Construct Controllers',
    shortDesc: 'Build REST endpoints (CRUD) supporting user actions.',
    details: 'Create REST controllers with routing configurations. Mapping annotations like @GetMapping and @PostMapping receive client requests and return objects parsed as JSON.',
    badge: 'HTTP Controllers',
    objectives: [
      'Expose @RestController API roots mapped to /api/transactions.',
      'Leverage RequestBody inputs with valid validation classes.',
      'Deploy CRUD interfaces and map HTTP response configurations.'
    ],
    tips: [
      'Return ResponseEntity packages specifying matching status indicators (e.g. 201 Created for POST, 204 No Content for Delete).'
    ],
    codeFiles: [
      {
        name: 'TransactionController.java',
        language: 'java',
        filepath: 'src/main/java/com/student/expensetracker/controller/TransactionController.java',
        content: `package com.student.expensetracker.controller;

import com.student.expensetracker.entity.Transaction;
import com.student.expensetracker.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    @GetMapping
    public ResponseEntity<List<Transaction>> getAll(Long currentUserId) {
        List<Transaction> txs = transactionService.getUserTransactions(currentUserId);
        return ResponseEntity.ok(txs);
    }

    @PostMapping
    public ResponseEntity<Transaction> add(@Valid @RequestBody Transaction transaction) {
        Transaction created = transactionService.createTransaction(transaction);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remove(@PathVariable Long id, Long currentUserId) {
        transactionService.deleteTransaction(id, currentUserId);
        return ResponseEntity.noContent().build();
    }
}
`
      }
    ]
  },
  {
    id: 8,
    title: 'Deploy JWT Security',
    shortDesc: 'Configure Spring Security filters to validate web requests.',
    details: 'Inject standard JSON Web Tokens security mechanisms. Spring intercepts requests, decodes auth headers, and fills authentication contexts before routes are entered.',
    badge: 'JWT Hardening',
    objectives: [
      'Configure SecurityFilterChain to permit login endpoints and secure other routes.',
      'Build JwtUtils parsing string claims and verifying exp limits.',
      'Install JwtRequestFilter in Spring FilterChain pipeline.'
    ],
    tips: [
      'Store JWT secrets as external environment properties, never commit plain secret credentials directly to raw files.'
    ],
    codeFiles: [
      {
        name: 'JwtTokenProvider.java',
        language: 'java',
        filepath: 'src/main/java/com/student/expensetracker/security/JwtTokenProvider.java',
        content: `package com.student.expensetracker.security;

import io.jsonwebtoken.*;
import org.springframework.stereotype.Component;
import java.util.Date;

@Component
public class JwtTokenProvider {

    private final String JWT_SECRET = "9a7f34c26a9e10ff6122d9c1044738747fceb4cf9a77197bdad0c10a48b";
    private final long JWT_EXPIRATION_MS = 86400000; // 1 day

    public String generateToken(String username) {
        return Jwts.builder()
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + JWT_EXPIRATION_MS))
                .signWith(SignatureAlgorithm.HS512, JWT_SECRET)
                .compact();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser().setSigningKey(JWT_SECRET).parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public String getUsernameFromToken(String token) {
        return Jwts.parser()
                .setSigningKey(JWT_SECRET)
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }
}
`
      }
    ]
  },
  {
    id: 9,
    title: 'Monthly Summaries & Filters',
    shortDesc: 'Calculate balance sheets and summaries dynamically.',
    details: 'Aggregate numeric inputs over monthly calendars. Filters parse category names and handle paginated list indexes seamlessly in Spring Boot JPA.',
    badge: 'API Enhancements',
    objectives: [
      'Write custom summaries endpoints reporting income, expense and balances.',
      'Deploy dynamic Pageable elements in controller queries.',
      'Introduce optional filter bindings for Category matching.'
    ],
    tips: [
      'Calculate totals inside Postgres SQL aggregates using database queries to prevent local server memory overflows.'
    ],
    codeFiles: [
      {
        name: 'SummaryController.java',
        language: 'java',
        filepath: 'src/main/java/com/student/expensetracker/controller/SummaryController.java',
        content: `package com.student.expensetracker.controller;

import com.student.expensetracker.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/summary")
public class SummaryController {

    @Autowired
    private TransactionRepository transactionRepository;

    @GetMapping("/monthly")
    public ResponseEntity<Map<String, Object>> getMonthlySummary(
            @RequestParam int year,
            @RequestParam int month,
            Long currentUserId) {

        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());

        BigDecimal income = transactionRepository.calculateTotalInPeriod(currentUserId, "INCOME", start, end);
        BigDecimal expense = transactionRepository.calculateTotalInPeriod(currentUserId, "EXPENSE", start, end);

        if (income == null) income = BigDecimal.ZERO;
        if (expense == null) expense = BigDecimal.ZERO;

        Map<String, Object> response = new HashMap<>();
        response.put("year", year);
        response.put("month", month);
        response.put("totalIncome", income);
        response.put("totalExpense", expense);
        response.put("balance", income.subtract(expense));

        return ResponseEntity.ok(response);
    }
}
`
      }
    ]
  },
  {
    id: 10,
    title: 'Swagger & OpenAPI Docs',
    shortDesc: 'Construct Swagger schemas to facilitate API interaction.',
    details: 'Integrate live endpoint browsers. Using OpenAPI definitions automatically updates active local routing lists in web formats.',
    badge: 'Auto Document',
    objectives: [
      'Incorporate springdoc-openapi-starter-webmvc dependencies.',
      'Check standard endpoint layout maps at http://localhost:8080/swagger-ui/index.html.',
      'Provide annotation descriptors explaining standard security contexts.'
    ],
    tips: [
      'Utilize @Tag classes to name dashboard menus and clearly organize user operations.'
    ],
    codeFiles: [
      {
        name: 'SwaggerConfig.java',
        language: 'java',
        filepath: 'src/main/java/com/student/expensetracker/config/SwaggerConfig.java',
        content: `package com.student.expensetracker.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI expenseTrackerOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Expense Tracker REST API")
                        .description("Backend engine managing personal incomes, transactions, and category metrics.")
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("Student Project Coordinator")
                                .email("coordinator@expensetracker.com")));
    }
}
`
      }
    ]
  },
  {
    id: 11,
    title: 'JUnit Integration Tests',
    shortDesc: 'Automate endpoint tests and verify response status codes.',
    details: 'Employ testing frameworks to guarantee secure behaviors. Using MockMvc simulates REST client headers without requiring an active public port mapping.',
    badge: 'Quality Control',
    objectives: [
      'Set up JUnit test blocks utilizing @SpringBootTest controls.',
      'Write status verification checks confirming that unsecured calls are properly rejected.',
      'Simulate correct CRUD actions for Transaction saves.'
    ],
    tips: [
      'Clear transaction environments before each execution setup block using @BeforeEach configurations to ensure clean test states.'
    ],
    codeFiles: [
      {
        name: 'TransactionControllerIT.java',
        language: 'java',
        filepath: 'src/test/java/com/student/expensetracker/TransactionControllerIT.java',
        content: `package com.student.expensetracker;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

@SpringBootTest
@AutoConfigureMockMvc
public class TransactionControllerIT {

    @Autowired
    private MockMvc mockMvc;

    @Test
    public void givenUnauthenticatedUser_whenGetTransactions_thenReturns401() throws Exception {
        mockMvc.perform(get("/api/transactions"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    public void givenValidCredentials_whenAuthRequested_thenSuccess() throws Exception {
        String reqBody = "{\\"username\\":\\"student_coder\\",\\"password\\":\\"pass123\\"}";
        
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(reqBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists());
    }
}
`
      }
    ]
  },
  {
    id: 12,
    title: 'Polish & Push to GitHub',
    shortDesc: 'Write your README and get ready for recruiter reviews.',
    details: 'Consolidate project details. Make code bases easily deployable on recruiters\' systems through detailed guide files.',
    badge: 'Deliverable',
    objectives: [
      'Draft a README containing build execution commands.',
      'Showcase Swagger screenshots and schema layout diagrams.',
      'Describe Java parameters and local database connection values clearly.'
    ],
    tips: [
      'Document instructions indicating how to configure local Postgres databases easily.'
    ],
    codeFiles: [
      {
        name: 'README.md',
        language: 'markdown',
        filepath: 'README.md',
        content: `# Expense Tracker REST API - Spring Boot Project

A robust, enterprise-grade Spring Boot REST API that enables students and users to manage personal expenses, budget categorization, and monthly financial summaries. 

## Tech Stack
* **Java 17**
* **Spring Boot 3.2.3**
* **Spring Data JPA & Hibernate**
* **PostgreSQL**
* **Spring Security & JWT Authentication**
* **JUnit 5 / MockMvc Integration Testing**
* **Swagger UI / OpenAPI 3.0**

## Quick Start Configuration

1. **Database Setup**: Create a local PostgreSQL database named \`expense_db\`.
2. **Configuration**: Edit URL, connection root and password fields in \`src/main/resources/application.properties\`.
3. **Execution**:
   \`\`\`bash
   mvn clean spring-boot:run
   \`\`\`
   
4. **Interactive OpenAPI Sandbox**: Access \`http://localhost:8080/swagger-ui.html\` in your browser to inspect or run endpoint calls.
`
      }
    ]
  }
];
