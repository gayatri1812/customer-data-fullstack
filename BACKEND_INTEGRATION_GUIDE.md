# Backend Integration Guide

## Overview
This guide provides step-by-step instructions to connect the Angular application to a backend API for persisting customer data to a database.

---

## Architecture

### Frontend Components
- **ApiService** (`src/app/api/services/api.service.ts`): HTTP client for all API calls
- **API Models** (`src/app/api/models/api.model.ts`): Request/Response DTOs
- **Customer Component**: Uses ApiService for CRUD operations

### Backend Requirements
- **Language**: Node.js/Express, Java, Python, C#, or any REST API framework
- **Database**: PostgreSQL, MySQL, MongoDB, SQL Server, etc.
- **Authentication**: JWT tokens (Bearer token)
- **API Format**: RESTful JSON

---

## API Endpoints Required

### 1. Authentication
```
POST /api/auth/login
  Body: { email, password, role }
  Response: { token, user }
```

### 2. Customer Management

#### Get All Customers
```
GET /api/customers?page=1&pageSize=10&search=john
  Headers: { Authorization: Bearer <token> }
  Response: {
    data: Customer[],
    total: number,
    page: number,
    pageSize: number,
    totalPages: number
  }
```

#### Get Single Customer
```
GET /api/customers/:id
  Headers: { Authorization: Bearer <token> }
  Response: { success, message, data: Customer }
```

#### Create Customer
```
POST /api/customers
  Headers: { Authorization: Bearer <token>, Content-Type: application/json }
  Body: {
    name: string,
    email: string,
    phone: string,
    isExisting: boolean,
    city: string
  }
  Response: { success, message, data: Customer }
```

#### Update Customer
```
PUT /api/customers/:id
  Headers: { Authorization: Bearer <token>, Content-Type: application/json }
  Body: { name?, email?, phone?, isExisting?, city? }
  Response: { success, message, data: Customer }
```

#### Delete Customer
```
DELETE /api/customers/:id
  Headers: { Authorization: Bearer <token> }
  Response: { success, message, data: null }
```

#### Bulk Create Customers
```
POST /api/customers/bulk/create
  Headers: { Authorization: Bearer <token>, Content-Type: application/json }
  Body: { customers: Customer[] }
  Response: { success, message, data: Customer[] }
```

#### Bulk Delete Customers
```
POST /api/customers/bulk/delete
  Headers: { Authorization: Bearer <token>, Content-Type: application/json }
  Body: { ids: string[] }
  Response: { success, message, data: null }
```

#### Export to CSV
```
GET /api/customers/export/csv
  Headers: { Authorization: Bearer <token> }
  Response: File (CSV)
```

#### Import from CSV
```
POST /api/customers/import/csv
  Headers: { Authorization: Bearer <token> }
  Body: FormData { file: File }
  Response: { success, message, data: Customer[] }
```

---

## Customer Model

### Database Schema
```sql
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  isExisting BOOLEAN DEFAULT FALSE,
  city VARCHAR(100) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  createdBy UUID,
  updatedBy UUID,
  FOREIGN KEY (createdBy) REFERENCES users(id),
  FOREIGN KEY (updatedBy) REFERENCES users(id)
);

CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_name ON customers(name);
```

### Validation Rules
- **Name**: Required, min 2 chars, max 255 chars
- **Email**: Required, valid email format, unique
- **Phone**: Required, min 10 chars, max 20 chars
- **City**: Required, min 2 chars, max 100 chars
- **isExisting**: Boolean, default false

---

## Error Handling

### HTTP Status Codes
- **200 OK**: Successful GET/PUT request
- **201 Created**: Successful POST request
- **204 No Content**: Successful DELETE request
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Missing or invalid token
- **403 Forbidden**: User lacks permission
- **404 Not Found**: Resource not found
- **409 Conflict**: Duplicate email or ID conflict
- **422 Unprocessable Entity**: Validation error
- **500 Internal Server Error**: Server error

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "details": {
    "field1": "Error message",
    "field2": "Error message"
  }
}
```

---

## Configuration

### Frontend Configuration
Update API base URL in `src/app/api/services/api.service.ts`:

```typescript
private readonly API_BASE_URL = 'http://localhost:3000/api'; // Change to your API URL
```

### Environment-Based Configuration
For different environments, use `environment.ts`:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};

// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://api.yourdomain.com/api'
};
```

---

## Implementation Steps

### Step 1: Set Up Backend Server
1. Create a new Node.js/Express project (or use your preferred framework)
2. Install dependencies: `npm install express cors dotenv`
3. Set up database connection
4. Create customer table/schema

### Step 2: Implement Authentication
1. Create `/api/auth/login` endpoint
2. Generate JWT tokens
3. Store tokens securely
4. Implement token validation middleware

### Step 3: Implement Customer CRUD
1. Create GET `/api/customers` (list with pagination)
2. Create GET `/api/customers/:id` (get single)
3. Create POST `/api/customers` (create)
4. Create PUT `/api/customers/:id` (update)
5. Create DELETE `/api/customers/:id` (delete)

### Step 4: Add Bulk Operations
1. Implement POST `/api/customers/bulk/create`
2. Implement POST `/api/customers/bulk/delete`

### Step 5: Add Import/Export
1. Implement GET `/api/customers/export/csv`
2. Implement POST `/api/customers/import/csv`

### Step 6: Add Middleware
1. CORS middleware for cross-origin requests
2. JWT authentication middleware
3. Error handling middleware
4. Request validation middleware

### Step 7: Test Endpoints
Use Postman or similar tool to test all endpoints:
1. Test authentication
2. Test CRUD operations
3. Test bulk operations
4. Test error scenarios

---

## Security Considerations

### 1. Authentication & Authorization
- ✅ Use JWT tokens with expiration
- ✅ Validate token on each request
- ✅ Implement role-based access control
- ✅ Use HTTPS in production

### 2. Data Validation
- ✅ Validate all input on backend
- ✅ Sanitize user input to prevent SQL injection
- ✅ Use parameterized queries
- ✅ Implement request rate limiting

### 3. CORS Configuration
```javascript
// Backend (Express example)
app.use(cors({
  origin: 'http://localhost:4200', // Frontend URL
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
```

### 4. Data Protection
- ✅ Hash passwords using bcrypt
- ✅ Use encryption for sensitive data
- ✅ Implement audit logging
- ✅ Regular security updates

---

## Example: Node.js/Express Implementation

### Package.json
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "jsonwebtoken": "^9.0.0",
    "pg": "^8.8.0",
    "dotenv": "^16.0.3",
    "express-validator": "^7.0.0"
  }
}
```

### Basic Server Setup
```javascript
const express = require('express');
const cors = require('cors');
const pool = require('./db'); // PostgreSQL pool
const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);

// Error handling
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    success: false,
    message: err.message,
    details: err.details
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

---

## Troubleshooting

### CORS Errors
- **Issue**: "Access-Control-Allow-Origin" error
- **Solution**: Configure CORS in backend to allow frontend domain

### 401 Unauthorized
- **Issue**: Token missing or invalid
- **Solution**: Ensure token is sent in Authorization header

### 404 Not Found
- **Issue**: Endpoint doesn't exist
- **Solution**: Verify endpoint URL matches backend routing

### Database Connection
- **Issue**: Cannot connect to database
- **Solution**: Check database URL, credentials, and network connectivity

---

## Testing Checklist

- [ ] Authentication works correctly
- [ ] Create customer persists to database
- [ ] List customers retrieves from database
- [ ] Update customer saves changes
- [ ] Delete customer removes from database
- [ ] Bulk operations work correctly
- [ ] CSV export/import functions
- [ ] Pagination works on large datasets
- [ ] Search/filter returns correct results
- [ ] Error messages display correctly
- [ ] Unauthorized users cannot access data
- [ ] Duplicate emails are rejected
- [ ] Validation errors are handled

---

## Performance Optimization

### Backend Optimization
- Add database indexes on frequently searched columns
- Implement caching for frequently accessed data
- Use pagination to limit response size
- Compress API responses

### Frontend Optimization
- Lazy load customer data
- Implement virtual scrolling for large lists
- Cache API responses
- Debounce search requests

---

## Next Steps

1. Set up your backend API server
2. Update `API_BASE_URL` in ApiService
3. Implement all required endpoints
4. Run integration tests
5. Deploy to production

For questions or issues, refer to the Angular and backend framework documentation.
