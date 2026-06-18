# Verification Guide: Expense Tracker REST API

This guide provides step-by-step instructions on how to check, verify, and test that your Expense Tracker REST API is fully operational, secure, and ready for deployment.

---

## 1. Database Connectivity Check (PostgreSQL)

Before launching the Spring Boot server, verify that your relational database is active and reachable.

### Connection Parameters
* **URL:** `jdbc:postgresql://localhost:5432/expense_db`
* **Username:** `postgres`
* **Password:** `secure123` *(or your custom secure password)*
* **Driver:** `org.postgresql.Driver`

### Verification Steps
1. **Interactive Check:** Open your PostgreSQL terminal (`psql`) or graphical client (e.g., pgAdmin, DBeaver).
2. **Database Existence:** Run the command:
   ```sql
   SELECT datname FROM pg_database WHERE datname = 'expense_db';
   ```
   If empty, create the database:
   ```sql
   CREATE DATABASE expense_db;
   ```
3. **Table Generation Check:** Start your Spring Boot application. Because `spring.jpa.hibernate.ddl-auto=update` is active, Hibernate will auto-generate the tables. Verify their existence:
   ```sql
   \dt
   -- Should display: users, categories, transactions
   ```

---

## 2. Authentication & JWT Validation

All write endpoints and personal data queries require a secure JSON Web Token (JWT). You must register or log in first to receive a token.

### A. Register / Authenticate
* **HTTP Method:** `POST`
* **URL:** `http://localhost:8080/api/auth/register` *(or `/api/auth/login`)*
* **Payload (JSON):**
  ```json
  {
    "username": "student_coder",
    "email": "student@university.edu",
    "password": "pass123"
  }
  ```
* **Expected Response Header/Body:** `200 OK` or `201 Created` returning a valid bearer string:
  ```json
  {
    "token": "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJzdWRlbnRfY29kZXIiLCJleHAiOjE4MDY5MzQ2MDB9..."
  }
  ```

### B. Route Access Check (Unauthenticated)
* **HTTP Method:** `GET`
* **URL:** `http://localhost:8080/api/transactions`
* **Expected Response:** `401 Unauthorized` (confirms our security filters protect client data successfully).

### C. Route Access Check (Authenticated)
* **HTTP Method:** `GET`
* **URL:** `http://localhost:8080/api/transactions`
* **Request Header:**
  ```http
  Authorization: Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIi...
  ```
* **Expected Response:** `200 OK` displaying a JSON array of your recorded transactions.

---

## 3. Swagger UI & OpenAPI Specification

Springdoc-OpenAPI dynamically analyzes your Java controllers and generates an interactive web interface.

### Verification Steps
1. Start your Spring Boot application locally.
2. In your web browser, navigate to:
   ```
   http://localhost:8080/swagger-ui/index.html
   ```
3. **Visual Audit:** Confirm that the page displays the **Expense Tracker REST API** header, with endpoints sorted under:
   * `auth-controller`
   * `category-controller`
   * `transaction-controller`
   * `summary-controller`
4. **Interactive Sandbox test:**
   * Click **Authorize** in the upper right.
   * Paste your active token: `Bearer <your_jwt_string_here>`.
   * Open the `GET /api/transactions` node, click **Try it out**, and click **Execute**.
   * Confirm that the response displays a dynamic code of `200 OK`.

---

## 4. Run Automated JUnit Integration Tests

JUnit tests simulate web traffic to confirm your backend business rules and endpoints behave correctly without spawning a heavy web container.

### Testing Command (Maven)
Execute the following verification command in your project root terminal:
```bash
mvn clean test
```

### Key Test Case Verifications
* **`givenUnauthenticatedUser_whenGetTransactions_thenReturns401`:** Assures authentication filters are actively guarding resources.
* **`givenValidCredentials_whenAuthRequested_thenSuccess`:** Assures users can query signatures and pass token values safely.

---

## 5. API Endpoint Verification Matrix

Refer to this matrix to manually execute checks via curl, Postman, or our simulated Rest Playground:

| Endpoint Route | HTTP Method | Auth Required | Expected Output | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | No | `201 Created` | Register new user |
| `/api/auth/login` | `POST` | No | `200 OK` (with token) | Sign in and retrieve JWT keys |
| `/api/categories` | `GET` | Yes | `200 OK` (Array) | Fetch active category list |
| `/api/transactions` | `GET` | Yes | `200 OK` (Array) | Retrieve user's transaction history |
| `/api/transactions` | `POST` | Yes | `201 Created` | Add income or expense receipt |
| `/api/transactions/{id}` | `DELETE` | Yes | `204 No Content` | Wipe redundant records |
| `/api/summary/monthly` | `GET` | Yes | `200 OK` (Metrics) | Pull income/expense aggregate metrics |
