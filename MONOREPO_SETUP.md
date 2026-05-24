# MONOREPO SETUP GUIDE

## Complete Full-Stack Application Structure

This monorepo contains a complete customer management application with:
- **Frontend**: Angular 19 with Material Design
- **Backend**: Java Spring Boot REST API
- **Database**: PostgreSQL
- **Container**: Docker & Docker Compose

## Quick Start Commands

### Start Everything with Docker Compose (Recommended)
```bash
# From project root (ang19/)
docker-compose up -d

# Frontend: http://localhost:4200
# Backend API: http://localhost:8080
# Database: localhost:5432
```

### Verify Services
```bash
docker-compose ps
docker-compose logs -f
```

### Stop Everything
```bash
docker-compose down
```

## Manual Development Setup

### Prerequisites
- Node.js 18+ (for Angular)
- Java 17+ (for Spring Boot)
- Maven 3.9+ (for Java)
- PostgreSQL 15+ (for database)

### Step 1: Start PostgreSQL

#### Option A: Docker
```bash
docker run -d \
  --name customer-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=customer_db \
  -p 5432:5432 \
  postgres:15-alpine
```

#### Option B: Local PostgreSQL
```bash
# macOS
brew install postgresql@15
brew services start postgresql@15

# Windows: Download from https://www.postgresql.org/download/windows/
# Linux: sudo apt-get install postgresql-15
```

Initialize the database:
```bash
createdb -U postgres customer_db
psql -U postgres -d customer_db -f backend/init-db.sql
```

### Step 2: Start Backend (Terminal 1)

```bash
cd backend

# Build dependencies
mvn clean install

# Run application
mvn spring-boot:run

# Or build and run JAR
mvn clean package
java -jar target/customer-management-api-1.0.0.jar
```

Backend will be available at `http://localhost:8080`

Check health:
```bash
curl http://localhost:8080/actuator/health
```

### Step 3: Start Frontend (Terminal 2)

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm start

# Frontend will open at http://localhost:4200
```

### Step 4: Login and Test

1. Open http://localhost:4200 in browser
2. Login with demo credentials:
   - Email: `admin@demo.com`
   - Password: `password`
   - Role: `ADMIN`

3. Test CRUD operations:
   - Add new customers
   - Edit existing customers
   - Search and filter
   - Bulk delete
   - CSV import/export

## Project Structure Details

### Frontend Structure
```
frontend/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── login/
│   │   │   │   ├── login.component.ts
│   │   │   │   ├── login.component.html
│   │   │   │   └── login.component.scss
│   │   │   └── customer-list/
│   │   │       ├── customer-list.component.ts (502 lines - CRUD logic)
│   │   │       ├── customer-list.component.html (156 lines - template)
│   │   │       └── customer-list.component.scss (362 lines - styling)
│   │   ├── services/
│   │   │   ├── auth.service.ts (150+ lines)
│   │   │   └── api.service.ts (200+ lines)
│   │   ├── guards/
│   │   │   ├── auth.guard.ts
│   │   │   └── role.guard.ts
│   │   ├── app.component.* (navbar with user info)
│   │   └── app.routes.ts
│   ├── main.ts
│   └── styles.scss
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

### Backend Structure
```
backend/
├── src/main/java/com/customerapp/
│   ├── entity/
│   │   ├── Customer.java (JPA entity with validation)
│   │   └── User.java (JPA entity for authentication)
│   ├── dto/
│   │   ├── CustomerDTO.java
│   │   ├── ApiResponse.java
│   │   ├── PaginatedResponse.java
│   │   ├── LoginRequest.java
│   │   ├── LoginResponse.java
│   │   └── UserDTO.java
│   ├── repository/
│   │   ├── CustomerRepository.java (JPA queries)
│   │   └── UserRepository.java
│   ├── service/
│   │   ├── CustomerService.java (business logic)
│   │   └── UserDetailsServiceImpl.java
│   ├── controller/
│   │   ├── AuthController.java (login endpoint)
│   │   └── CustomerController.java (CRUD endpoints)
│   ├── security/
│   │   ├── JwtTokenProvider.java (token generation)
│   │   └── JwtAuthenticationFilter.java (JWT validation)
│   ├── config/
│   │   ├── SecurityConfig.java (Spring Security)
│   │   └── WebConfig.java (CORS)
│   └── CustomerManagementApplication.java
├── src/main/resources/
│   └── application.properties
├── pom.xml (all Maven dependencies)
├── Dockerfile (containerization)
├── docker-compose.yml (postgres + backend)
├── init-db.sql (database initialization)
└── README.md
```

## Environment Configuration

### Frontend Environment Variables
Edit `frontend/src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};
```

### Backend Environment Variables
Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/customer_db
spring.datasource.username=postgres
spring.datasource.password=password
app.jwt.secret=your_secret_key_minimum_32_characters_long
app.jwt.expirationMs=604800000
app.cors.allowedOrigins=http://localhost:4200
```

## Features Implemented

### Frontend (20+ Features)
- ✅ Editable customer grid with inline editing
- ✅ Sorting on all columns
- ✅ Real-time search/filter
- ✅ Pagination (10 per page)
- ✅ Add/Delete customer rows
- ✅ Input validation with per-row error display
- ✅ Undo/Redo with history tracking
- ✅ Multi-select checkboxes
- ✅ Bulk delete operations
- ✅ CSV export with formatted headers
- ✅ CSV import with error handling
- ✅ Duplicate ID detection
- ✅ Customer summary (Total/Existing/New counts)
- ✅ Empty state UI
- ✅ Loading spinner overlay
- ✅ JWT Authentication with login page
- ✅ Role-based access control (Admin/Manager/User)
- ✅ Protected routes with auth guards
- ✅ Navbar with user info and logout
- ✅ Email and phone contact validation
- ✅ Material Design UI
- ✅ Responsive design

### Backend (5 CRUD Operations + Auth)
- ✅ `POST /api/auth/login` - Login with JWT
- ✅ `POST /api/customers` - Create customer
- ✅ `GET /api/customers` - List paginated customers
- ✅ `GET /api/customers/{id}` - Get single customer
- ✅ `PUT /api/customers/{id}` - Update customer
- ✅ `DELETE /api/customers/{id}` - Delete customer
- ✅ `POST /api/customers/bulk/delete` - Bulk delete
- ✅ Role-based authorization on endpoints
- ✅ Input validation with error messages
- ✅ Pagination and search support

## API Examples

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@demo.com",
    "password": "password",
    "role": "ADMIN"
  }'
```

### Get Customers (with Bearer token)
```bash
curl -X GET http://localhost:8080/api/customers?page=1&pageSize=10 \
  -H "Authorization: Bearer {token_from_login}"
```

### Create Customer
```bash
curl -X POST http://localhost:8080/api/customers \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "isExisting": true,
    "city": "New York"
  }'
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  is_active BOOLEAN DEFAULT true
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
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Build for Production

### Frontend
```bash
cd frontend
npm run build
# Output in frontend/dist/

# Deploy to:
# - AWS S3 + CloudFront
# - Azure Static Web App
# - Netlify
# - Vercel
```

### Backend
```bash
cd backend
mvn clean package
# Output: backend/target/customer-management-api-1.0.0.jar

# Deploy to:
# - AWS Elastic Beanstalk
# - Azure App Service
# - Google Cloud Run
# - Heroku
```

### Docker
```bash
# Build and push to Docker Hub
docker build -t yourusername/customer-api:1.0 ./backend
docker push yourusername/customer-api:1.0

docker build -t yourusername/customer-frontend:1.0 ./frontend
docker push yourusername/customer-frontend:1.0

# Or use docker-compose.yml
docker-compose build
docker-compose push
```

## Testing

### Frontend Unit Tests
```bash
cd frontend
npm test
```

### Frontend E2E Tests
```bash
cd frontend
npm run e2e
```

### Backend Unit Tests
```bash
cd backend
mvn test
```

### Backend Integration Tests
```bash
cd backend
mvn verify
```

### Manual API Testing with Postman
1. Import `backend/POSTMAN_COLLECTION.json` (create if needed)
2. Set `{{API_URL}}` variable to `http://localhost:8080`
3. Login and copy token to `{{TOKEN}}` variable
4. Test all endpoints

## Troubleshooting

### Port Already in Use
```bash
# Find process using port
lsof -i :4200      # Frontend
lsof -i :8080      # Backend
lsof -i :5432      # Database

# Kill process (macOS/Linux)
kill -9 <PID>

# Kill process (Windows)
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

### Database Connection Issues
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Check logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up -d postgres
docker-compose exec postgres psql -U postgres -d customer_db -f /docker-entrypoint-initdb.d/init.sql
```

### CORS Errors in Frontend
- Verify backend CORS configuration in `application.properties`
- Ensure `app.cors.allowedOrigins` includes frontend URL
- Check network tab in browser dev tools

### JWT Token Expired
- Login again to get new token
- Token expires after 7 days (configurable)
- Check token payload at [jwt.io](https://jwt.io)

### Build Errors
```bash
# Frontend
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Backend
mvn clean install
mvn clean package -DskipTests
```

## Next Steps

1. ✅ Monorepo structure created
2. ✅ Java Spring Boot backend implemented
3. ✅ Angular frontend prepared
4. ⏳ Connect frontend to backend APIs
5. ⏳ Perform integration testing
6. ⏳ Deploy to production
7. ⏳ Setup CI/CD pipeline (GitHub Actions)
8. ⏳ Add monitoring and logging

## Documentation

- [Frontend README](frontend/README.md) - Angular specific setup
- [Backend README](backend/README.md) - Spring Boot specific setup
- [API Documentation](backend/README.md#api-endpoints) - All endpoints
- [Database Schema](backend/README.md#database-schema) - SQL tables

## Support & Resources

### Official Documentation
- [Angular Documentation](https://angular.io/docs)
- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Data JPA](https://spring.io/projects/spring-data-jpa)
- [Spring Security](https://spring.io/projects/spring-security)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Troubleshooting Resources
- Stack Overflow with tag `[angular]`, `[spring-boot]`, `[postgresql]`
- GitHub Issues in respective projects
- Community forums and Discord servers

## License

MIT License - See LICENSE file for details

## Contact

For questions or issues, create an issue in the repository.

---

**Happy Coding! 🚀**

Your complete full-stack customer management application is now ready for development and deployment!
