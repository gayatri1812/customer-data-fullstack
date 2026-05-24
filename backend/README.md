# Customer Management Backend

Complete Java Spring Boot REST API for the Customer Management application.

## Project Structure

```
backend/
├── src/main/java/com/customerapp/
│   ├── entity/
│   │   ├── Customer.java          # JPA Entity for customers
│   │   └── User.java              # JPA Entity for users/authentication
│   ├── dto/
│   │   ├── CustomerDTO.java       # Data Transfer Object
│   │   ├── ApiResponse.java       # Generic API response wrapper
│   │   ├── PaginatedResponse.java # Pagination response
│   │   ├── LoginRequest.java      # Login request DTO
│   │   ├── LoginResponse.java     # Login response with token
│   │   └── UserDTO.java           # User data transfer object
│   ├── repository/
│   │   ├── CustomerRepository.java # Database access for customers
│   │   └── UserRepository.java     # Database access for users
│   ├── service/
│   │   ├── CustomerService.java       # Business logic for customers
│   │   └── UserDetailsServiceImpl.java # Spring Security user service
│   ├── controller/
│   │   ├── AuthController.java        # Authentication endpoints
│   │   └── CustomerController.java    # Customer CRUD endpoints
│   ├── security/
│   │   ├── JwtTokenProvider.java      # JWT token generation/validation
│   │   └── JwtAuthenticationFilter.java # JWT authentication filter
│   ├── config/
│   │   ├── SecurityConfig.java   # Spring Security configuration
│   │   └── WebConfig.java        # CORS and web configuration
│   └── CustomerManagementApplication.java # Main Spring Boot app
├── src/main/resources/
│   └── application.properties  # Application configuration
├── pom.xml                      # Maven project configuration
├── docker-compose.yml          # Docker Compose for local development
├── Dockerfile                  # Docker image configuration
├── init-db.sql                # Database initialization script
└── README.md                   # This file
```

## Prerequisites

- Java 17+
- Maven 3.9+
- PostgreSQL 15+ (or use Docker)
- Docker & Docker Compose (optional, for containerized setup)

## Installation & Setup

### Option 1: Using Docker Compose (Recommended)

```bash
cd backend

# Start PostgreSQL and Backend
docker-compose up -d

# Check logs
docker-compose logs -f backend
```

The backend will be available at `http://localhost:8080`

### Option 2: Manual Setup

1. **Setup PostgreSQL Database**
   ```bash
   # Create database
   createdb customer_db
   
   # Run initialization script
   psql -U postgres -d customer_db -f init-db.sql
   ```

2. **Build the Application**
   ```bash
   cd backend
   mvn clean install
   ```

3. **Run the Application**
   ```bash
   mvn spring-boot:run
   ```

   The backend will start at `http://localhost:8080`

## Configuration

Edit `src/main/resources/application.properties`:

```properties
# Server Configuration
server.port=8080

# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/customer_db
spring.datasource.username=postgres
spring.datasource.password=password

# JWT Secret (change in production!)
app.jwt.secret=your_super_secret_jwt_key_change_in_production_at_least_32_characters_long
app.jwt.expirationMs=604800000

# CORS Origins
app.cors.allowedOrigins=http://localhost:4200,http://localhost:3000
```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| POST | `/api/auth/login` | Login with email, password, and role | No |
| GET | `/api/auth/validate` | Validate JWT token | Yes |

### Customers

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|----------------|--------|
| GET | `/api/customers` | Get paginated customers (with optional search) | Yes | Any |
| GET | `/api/customers/{id}` | Get customer by ID | Yes | Any |
| POST | `/api/customers` | Create new customer | Yes | ADMIN, MANAGER |
| PUT | `/api/customers/{id}` | Update customer | Yes | ADMIN, MANAGER |
| DELETE | `/api/customers/{id}` | Delete customer | Yes | ADMIN, MANAGER |
| POST | `/api/customers/bulk/delete` | Bulk delete customers | Yes | ADMIN |

### Query Parameters

**GET /api/customers**
- `page` (default: 1) - Page number for pagination
- `pageSize` (default: 10) - Number of records per page
- `search` (optional) - Search customers by name, email, or city

## Request/Response Examples

### Login Request
```json
POST /api/auth/login
{
  "email": "admin@demo.com",
  "password": "password",
  "role": "ADMIN"
}
```

### Login Response
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzUxMiJ9...",
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "email": "admin@demo.com",
      "name": "Admin User",
      "role": "ADMIN"
    }
  },
  "timestamp": "2024-04-14T10:30:00"
}
```

### Get Customers (Paginated)
```json
GET /api/customers?page=1&pageSize=10

Response:
{
  "success": true,
  "message": "Customers retrieved successfully",
  "data": {
    "data": [
      {
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "+1234567890",
        "isExisting": true,
        "city": "New York",
        "createdAt": "2024-04-14T10:00:00",
        "updatedAt": "2024-04-14T10:00:00"
      }
    ],
    "total": 45,
    "page": 1,
    "pageSize": 10,
    "totalPages": 5
  },
  "timestamp": "2024-04-14T10:30:00"
}
```

### Create Customer
```json
POST /api/customers
Content-Type: application/json
Authorization: Bearer {token}

{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1987654321",
  "isExisting": false,
  "city": "Boston"
}

Response:
{
  "success": true,
  "message": "Customer created successfully",
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174001",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+1987654321",
    "isExisting": false,
    "city": "Boston",
    "createdAt": "2024-04-14T10:35:00",
    "updatedAt": "2024-04-14T10:35:00"
  },
  "timestamp": "2024-04-14T10:35:00"
}
```

## Demo Credentials

Three demo users are pre-loaded in the database:

| Email | Password | Role |
|-------|----------|------|
| admin@demo.com | password | ADMIN |
| manager@demo.com | password | MANAGER |
| user@demo.com | password | USER |

## Security Features

- **JWT Authentication**: Stateless token-based authentication
- **Role-Based Access Control**: Endpoints protected by user roles
- **Password Encryption**: BCrypt password encoding
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Method-Level Security**: Fine-grained endpoint authorization

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Customers Table
```sql
CREATE TABLE customers (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    is_existing BOOLEAN NOT NULL,
    city VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Building for Production

```bash
# Build JAR
mvn clean package

# Build Docker image
docker build -t customer-api:1.0 .

# Run Docker container
docker run -p 8080:8080 \
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/customer_db \
  -e APP_JWT_SECRET=your_production_secret_key \
  customer-api:1.0
```

## Environment Variables for Production

Set these environment variables before running:

```bash
SPRING_DATASOURCE_URL=jdbc:postgresql://prod-host:5432/customer_db
SPRING_DATASOURCE_USERNAME=produser
SPRING_DATASOURCE_PASSWORD=prodpassword
APP_JWT_SECRET=your_long_random_secret_key_min_32_chars
APP_JWT_EXPIRATION_MS=604800000
APP_CORS_ALLOWED_ORIGINS=https://yourdomain.com
```

## Testing

### Run Unit Tests
```bash
mvn test
```

### Run Integration Tests
```bash
mvn verify
```

### Test API with cURL

```bash
# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@demo.com",
    "password": "password",
    "role": "ADMIN"
  }'

# Get customers (with token from login response)
curl -X GET http://localhost:8080/api/customers?page=1&pageSize=10 \
  -H "Authorization: Bearer {token}"
```

## Troubleshooting

### Connection Refused Error
- Ensure PostgreSQL is running
- Check database connection string in `application.properties`
- Verify database name, username, and password

### JWT Token Invalid
- Check `app.jwt.secret` matches between frontend and backend
- Verify token hasn't expired (default: 7 days)
- Ensure token is sent with `Authorization: Bearer {token}` header

### CORS Errors
- Add frontend URL to `app.cors.allowedOrigins` in `application.properties`
- For development, use `*` (not recommended for production)

### Port Already in Use
- Change `server.port` in `application.properties`
- Or kill existing process: `lsof -i :8080` (Unix) or `netstat -ano | findstr :8080` (Windows)

## Next Steps

1. Connect Angular frontend to this backend
2. Update `API_BASE_URL` in Angular to `http://localhost:8080/api`
3. Test all CRUD operations through the UI
4. Deploy to cloud platform (AWS, Azure, Google Cloud, etc.)

## Support

For issues or questions, refer to:
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Data JPA Documentation](https://spring.io/projects/spring-data-jpa)
- [Spring Security Documentation](https://spring.io/projects/spring-security)
- [JWT (io.jsonwebtoken) Documentation](https://github.com/jwtk/jjwt)
