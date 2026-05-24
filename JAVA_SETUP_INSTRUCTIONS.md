# Java Spring Boot Backend - Setup Instructions

## Project Setup

### 1. Create Spring Boot Project
```bash
# Using Spring Boot CLI
spring boot new --type maven --build maven --javaVersion 17 --name customer-api customer-management-api

# Or create manually:
# Go to https://start.spring.io/
# Select:
# - Maven
# - Java 17
# - Spring Boot 3.x
# - Add dependencies: Spring Web, Spring Data JPA, PostgreSQL Driver
```

### 2. Project Structure
```
customer-management-api/
├── src/main/java/com/example/customermanagement/
│   ├── config/
│   │   ├── SecurityConfig.java
│   │   └── CorsConfig.java
│   ├── controller/
│   │   ├── AuthController.java
│   │   └── CustomerController.java
│   ├── service/
│   │   ├── AuthService.java
│   │   ├── CustomerService.java
│   │   └── JwtTokenProvider.java
│   ├── repository/
│   │   ├── CustomerRepository.java
│   │   └── UserRepository.java
│   ├── entity/
│   │   ├── Customer.java
│   │   └── User.java
│   ├── dto/
│   │   ├── CustomerDTO.java
│   │   ├── LoginRequest.java
│   │   ├── LoginResponse.java
│   │   └── ApiResponse.java
│   ├── exception/
│   │   ├── GlobalExceptionHandler.java
│   │   ├── ResourceNotFoundException.java
│   │   └── ValidationException.java
│   └── CustomerManagementApiApplication.java
├── src/main/resources/
│   ├── application.properties
│   └── application-dev.properties
└── pom.xml
```

### 3. Port Configuration
Server runs on port 3000 by default. To change:
```properties
server.port=3000
```
