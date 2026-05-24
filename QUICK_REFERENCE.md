# Quick Reference Guide

## 🚀 Start Application (1 Command)
```bash
docker-compose up -d
```

## 🌐 Access Points
| Service | URL |
|---------|-----|
| Frontend | http://localhost:4200 |
| Backend API | http://localhost:8080 |
| Database | localhost:5432 |

## 👤 Demo Credentials
```
Email:    admin@demo.com
Password: password
Role:     ADMIN
```

## 📁 Project Structure
```
ang19/
├── frontend/          ← Angular 19 app
├── backend/           ← Java Spring Boot app
├── docker-compose.yml ← Services orchestration
└── README.md          ← Documentation
```

## 🔑 API Endpoints

### Authentication
```bash
POST /api/auth/login
POST /api/auth/validate
```

### Customers (CRUD)
```bash
GET    /api/customers?page=1&pageSize=10
GET    /api/customers/{id}
POST   /api/customers
PUT    /api/customers/{id}
DELETE /api/customers/{id}
POST   /api/customers/bulk/delete
```

## 🛠️ Docker Commands

| Command | Purpose |
|---------|---------|
| `docker-compose up -d` | Start all services |
| `docker-compose down` | Stop all services |
| `docker-compose logs -f` | View logs |
| `docker-compose ps` | Check status |
| `docker-compose down -v` | Stop and remove data |

## 📦 Build Commands

### Frontend
```bash
cd frontend
npm install
npm start        # Development
npm run build    # Production
npm test         # Tests
```

### Backend
```bash
cd backend
mvn clean install
mvn spring-boot:run  # Development
mvn clean package    # Production build
mvn test             # Tests
```

## 🔍 Verification Commands

```bash
# Check all services running
docker-compose ps

# Test backend health
curl http://localhost:8080/actuator/health

# Test login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@demo.com","password":"password","role":"ADMIN"}'

# List customers (requires token)
curl -X GET http://localhost:8080/api/customers \
  -H "Authorization: Bearer {TOKEN}"
```

## 📋 Frontend Features (20+)
- ✅ Editable grid with inline editing
- ✅ Search, sort, pagination
- ✅ Add/Edit/Delete customers
- ✅ Bulk operations
- ✅ CSV import/export
- ✅ Undo/Redo
- ✅ Validation with error display
- ✅ JWT Authentication
- ✅ Role-based access control
- ✅ Responsive Material Design

## 📊 Backend Features
- ✅ RESTful API (7 endpoints)
- ✅ JWT Authentication
- ✅ Role-based authorization
- ✅ Pagination & search
- ✅ Input validation
- ✅ Error handling
- ✅ PostgreSQL integration
- ✅ Docker support

## 🗄️ Database

### Tables
- `users` (authentication)
- `customers` (main data)

### Demo Data Loaded
- 3 demo users with different roles
- Pre-configured database schema

## 🔐 Security

### JWT Configuration
- Secret: 32+ characters (change for production)
- Expiration: 7 days (604800000ms)
- Algorithm: HS512

### Roles
- ADMIN - Full access
- MANAGER - Create/Update/Delete
- USER - Read-only

## 📝 Configuration Files

| File | Purpose |
|------|---------|
| `backend/application.properties` | Backend config |
| `docker-compose.yml` | Services setup |
| `backend/Dockerfile` | Container image |
| `backend/init-db.sql` | Database schema |

## ⚠️ Production Checklist

- [ ] Change JWT secret to strong random string
- [ ] Update database password
- [ ] Enable HTTPS
- [ ] Configure CORS for specific domains
- [ ] Setup database backups
- [ ] Enable monitoring
- [ ] Setup CI/CD pipeline
- [ ] Configure environment variables
- [ ] Enable security headers
- [ ] Setup rate limiting

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process
lsof -i :4200  (frontend)
lsof -i :8080  (backend)
lsof -i :5432  (database)

# Kill process
kill -9 <PID>  (macOS/Linux)
netstat -ano | findstr :8080  (Windows)
```

### Services Won't Connect
```bash
# Reset everything
docker-compose down -v
docker-compose up -d
```

### Database Error
```bash
# Check database logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

## 📚 Documentation

- `README.md` - Main project info
- `MONOREPO_SETUP.md` - Detailed setup guide
- `MONOREPO_STRUCTURE.md` - File structure
- `backend/README.md` - Backend documentation
- `frontend/README.md` - Frontend documentation

## 🔄 Development Workflow

1. **Start services**: `docker-compose up -d`
2. **Make code changes** in `frontend/` or `backend/`
3. **Hot reload enabled** - changes auto-applied
4. **Test in browser** at http://localhost:4200
5. **Check backend logs**: `docker-compose logs -f backend`
6. **Commit changes** to git

## 🚀 Deployment

### Frontend
- Build: `npm run build`
- Deploy to: S3, Netlify, Vercel, Azure Static Web App

### Backend
- Build: `mvn clean package`
- Deploy to: AWS Elastic Beanstalk, Azure App Service, Google Cloud Run, Heroku

## 📞 Support

For issues:
1. Check documentation files
2. Review docker logs: `docker-compose logs`
3. Verify service health: `docker-compose ps`
4. Check configuration files
5. See troubleshooting section

---

**Quick Start:**
```bash
cd ang19
docker-compose up -d
# Visit http://localhost:4200
# Login: admin@demo.com / password / ADMIN
```

**Happy Coding! 🎉**
