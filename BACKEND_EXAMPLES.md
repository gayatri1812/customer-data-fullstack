# Backend Implementation Examples

## Node.js/Express + PostgreSQL Example

### 1. Database Setup

```sql
-- Create customers table
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  isExisting BOOLEAN DEFAULT FALSE,
  city VARCHAR(100) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create users table for authentication
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_customers_email ON customers(email);
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_users_email ON users(email);
```

### 2. Project Structure
```
backend/
├── config/
│   └── database.js
├── routes/
│   ├── auth.js
│   └── customers.js
├── middleware/
│   ├── auth.js
│   └── validation.js
├── controllers/
│   ├── authController.js
│   └── customerController.js
├── .env
├── server.js
└── package.json
```

### 3. Installation
```bash
npm init -y
npm install express cors dotenv jsonwebtoken pg bcryptjs express-validator multer csv-parser
npm install --save-dev nodemon
```

### 4. .env File
```
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/customer_db
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:4200
```

### 5. Database Configuration (config/database.js)
```javascript
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

module.exports = pool;
```

### 6. Authentication Middleware (middleware/auth.js)
```javascript
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

module.exports = authMiddleware;
```

### 7. Auth Controller (controllers/authController.js)
```javascript
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // For demo purposes, authenticate any user
    // In production, verify against database
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1 AND role = $2',
      [email, role]
    );

    let user = result.rows[0];

    if (!user) {
      // Create user if doesn't exist (demo mode)
      const newResult = await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4) RETURNING id, email, name, role',
        [email, password, email.split('@')[0], role]
      );
      user = newResult.rows[0];
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { token, user }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      details: error.message
    });
  }
};
```

### 8. Customer Controller (controllers/customerController.js)
```javascript
const pool = require('../config/database');
const { validationResult } = require('express-validator');

// Get all customers
exports.getCustomers = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, search = '' } = req.query;
    const offset = (page - 1) * pageSize;

    let query = 'SELECT * FROM customers';
    const params = [];

    if (search) {
      query += ' WHERE name ILIKE $1 OR email ILIKE $1 OR city ILIKE $1';
      params.push(`%${search}%`);
      const countQuery = await pool.query(
        'SELECT COUNT(*) FROM customers WHERE name ILIKE $1 OR email ILIKE $1 OR city ILIKE $1',
        [`%${search}%`]
      );
    }

    const countQuery = await pool.query(
      'SELECT COUNT(*) FROM customers'
    );
    const total = parseInt(countQuery.rows[0].count);

    query += ` ORDER BY createdAt DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(pageSize, offset);

    const result = await pool.query(query, params);

    return res.status(200).json({
      data: result.rows,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(total / pageSize)
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      details: error.message
    });
  }
};

// Get single customer
exports.getCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM customers WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer retrieved',
      data: result.rows[0]
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      details: error.message
    });
  }
};

// Create customer
exports.createCustomer = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({
        success: false,
        message: 'Validation error',
        details: errors.array()
      });
    }

    const { name, email, phone, isExisting, city } = req.body;

    const result = await pool.query(
      'INSERT INTO customers (name, email, phone, isExisting, city) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, email, phone, isExisting, city]
    );

    return res.status(201).json({
      success: true,
      message: 'Customer created',
      data: result.rows[0]
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
        details: error.detail
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Server error',
      details: error.message
    });
  }
};

// Update customer
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, isExisting, city } = req.body;

    const result = await pool.query(
      'UPDATE customers SET name = $1, email = $2, phone = $3, isExisting = $4, city = $5, updatedAt = CURRENT_TIMESTAMP WHERE id = $6 RETURNING *',
      [name, email, phone, isExisting, city, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer updated',
      data: result.rows[0]
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      details: error.message
    });
  }
};

// Delete customer
exports.deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM customers WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Customer deleted',
      data: null
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      details: error.message
    });
  }
};

// Bulk create
exports.bulkCreate = async (req, res) => {
  try {
    const { customers } = req.body;
    const createdCustomers = [];

    for (const customer of customers) {
      try {
        const result = await pool.query(
          'INSERT INTO customers (name, email, phone, isExisting, city) VALUES ($1, $2, $3, $4, $5) RETURNING *',
          [customer.name, customer.email, customer.phone, customer.isExisting, customer.city]
        );
        createdCustomers.push(result.rows[0]);
      } catch (error) {
        // Skip duplicate emails
        continue;
      }
    }

    return res.status(201).json({
      success: true,
      message: `${createdCustomers.length} customers created`,
      data: createdCustomers
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      details: error.message
    });
  }
};

// Bulk delete
exports.bulkDelete = async (req, res) => {
  try {
    const { ids } = req.body;
    await pool.query(
      'DELETE FROM customers WHERE id = ANY($1)',
      [ids]
    );

    return res.status(200).json({
      success: true,
      message: `${ids.length} customers deleted`,
      data: null
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error',
      details: error.message
    });
  }
};
```

### 9. Routes (routes/customers.js)
```javascript
const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/auth');
const { body } = require('express-validator');

// Validation middleware
const validateCustomer = [
  body('name').notEmpty().trim().escape(),
  body('email').isEmail().normalizeEmail(),
  body('phone').notEmpty().trim(),
  body('city').notEmpty().trim().escape()
];

// Routes
router.get('/', authMiddleware, customerController.getCustomers);
router.get('/:id', authMiddleware, customerController.getCustomer);
router.post('/', authMiddleware, validateCustomer, customerController.createCustomer);
router.put('/:id', authMiddleware, validateCustomer, customerController.updateCustomer);
router.delete('/:id', authMiddleware, customerController.deleteCustomer);
router.post('/bulk/create', authMiddleware, customerController.bulkCreate);
router.post('/bulk/delete', authMiddleware, customerController.bulkDelete);

module.exports = router;
```

### 10. Main Server (server.js)
```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const authMiddleware = require('./middleware/auth');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}));
app.use(express.json());

// Routes
app.post('/api/auth/login', require('./controllers/authController').login);
app.use('/api/customers', customerRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Server error'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

### 11. Running the Server
```bash
# Create .env file
# Update package.json with start script
# "start": "node server.js"
# "dev": "nodemon server.js"

npm run dev  # Development
npm start    # Production
```

---

## Testing with Postman

### 1. Login Request
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@demo.com",
  "password": "admin123",
  "role": "admin"
}

Response: { token, user }
```

### 2. Get Customers
```
GET http://localhost:3000/api/customers?page=1&pageSize=10
Authorization: Bearer <token>
```

### 3. Create Customer
```
POST http://localhost:3000/api/customers
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91-9876543210",
  "isExisting": true,
  "city": "Mumbai"
}
```

---

## Docker Setup (Optional)

### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### docker-compose.yml
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
      POSTGRES_DB: customer_db
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: .
    environment:
      DATABASE_URL: postgresql://user:password@postgres:5432/customer_db
      JWT_SECRET: your_secret_key
    ports:
      - "3000:3000"
    depends_on:
      - postgres

volumes:
  postgres_data:
```

### Running with Docker
```bash
docker-compose up
```

---

This example provides a complete backend implementation. Adapt it to your preferred tech stack!
