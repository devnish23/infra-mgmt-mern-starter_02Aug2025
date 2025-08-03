# Database Setup Guide

## Current Status
- ❌ **MongoDB**: Not connected (using in-memory storage)
- ❌ **Redis**: Not connected (for job queues)
- ✅ **Frontend**: Working with simplified backend
- ✅ **API Endpoints**: All working with mock data

## Setup Options

### Option 1: Quick Setup (Recommended)
Use the simplified backend for development:

```bash
# Start the simplified backend (in-memory storage)
cd backend
npx tsx src/index-simple.ts
```

**Pros:**
- No database installation required
- Works immediately
- Good for development/testing

**Cons:**
- Data is lost on restart
- No persistence
- Limited scalability

### Option 2: Production Setup (MongoDB)
For production with real data persistence:

#### Step 1: Install MongoDB
**Windows:**
```bash
# Download and install MongoDB Community Server
# https://www.mongodb.com/try/download/community

# Or use MongoDB Atlas (cloud)
# https://www.mongodb.com/atlas
```

**Linux (Ubuntu):**
```bash
# Install MongoDB
sudo apt update
sudo apt install mongodb

# Start MongoDB service
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

**macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB service
brew services start mongodb/brew/mongodb-community
```

#### Step 2: Setup Database
```bash
cd backend

# Run the database setup script
node setup-db.js
```

This will:
- Create the database `infra-mgmt`
- Create admin user: `admin@example.com` / `admin123`
- Add sample projects, applications, hardening runs, and scan runs

#### Step 3: Start Production Backend
```bash
# Start the production backend with MongoDB
npx tsx src/index-prod.ts
```

**Expected Output:**
```
Connected to MongoDB
Production server started on port 4000
MongoDB URI: mongodb://localhost:27017/infra-mgmt
Health check: http://localhost:4000/health
```

#### Step 4: Test Database Connection
```bash
# Test the health endpoint
curl http://localhost:4000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-08-03T...",
  "database": "connected"
}
```

### Option 3: Docker Setup (Recommended for Production)
```bash
# Create docker-compose.yml for MongoDB + Redis
docker-compose up -d

# Run database setup
node setup-db.js

# Start production backend
npx tsx src/index-prod.ts
```

## Database Schema

### Collections:
1. **users** - User accounts and authentication
2. **projects** - Infrastructure projects
3. **applications** - Applications and services
4. **hardeningruns** - Security hardening operations
5. **scanruns** - Security scanning operations

### Sample Data:
- **Admin User**: admin@example.com / admin123
- **Projects**: Alpha, Beta, Gamma
- **Applications**: Web App, Database, Load Balancer
- **Hardening Runs**: CIS Compliance, Security Hardening
- **Scan Runs**: Nmap, Vulnerability scans

## Environment Variables

Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/infra-mgmt

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Redis Configuration (for future job queues)
REDIS_URL=redis://localhost:6379
```

## Migration from Simplified to Production

1. **Backup any important data** from the simplified backend
2. **Run the database setup script** to create initial data
3. **Update frontend configuration** if needed
4. **Test all functionality** with the production backend

## Troubleshooting

### MongoDB Connection Issues:
```bash
# Check if MongoDB is running
mongo --eval "db.runCommand('ping')"

# Check MongoDB status
sudo systemctl status mongodb

# Check MongoDB logs
sudo journalctl -u mongodb
```

### Database Reset:
```bash
# Clear all data and start fresh
node setup-db.js
```

### Health Check:
```bash
# Test database connection
curl http://localhost:4000/health
```

## Next Steps

After setting up the database:

1. **Test all CRUD operations** (Create, Read, Update, Delete)
2. **Verify data persistence** across restarts
3. **Set up Redis** for job queues (optional)
4. **Configure backups** for production
5. **Set up monitoring** and logging

## Production Considerations

1. **Security**: Change default passwords and JWT secret
2. **Backups**: Set up automated database backups
3. **Monitoring**: Add health checks and alerts
4. **Scaling**: Consider MongoDB Atlas for cloud hosting
5. **Performance**: Add indexes for frequently queried fields 