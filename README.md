# Infra Management Platform

A comprehensive infrastructure management platform built with the MERN stack (MongoDB, Express.js, React, Node.js) for managing projects, applications, security scanning, hardening, and vendor integrations.

## 🚀 Features

### Core Management
- **Project Management**: Create, update, and manage infrastructure projects
- **Application Inventory**: Track applications, versions, and dependencies
- **Vendor Integration**: Real-time integration with Red Hat, VMware, and Microsoft APIs
- **Patch Management**: Automated patch discovery and management
- **End-of-Life Tracking**: Monitor EOL dates and plan migrations

### Security & Compliance
- **Security Scanning**: Nmap, dependency, configuration, and authenticated scans
- **CIS Hardening**: Automated compliance checks and remediation
- **Vulnerability Management**: Track and prioritize security vulnerabilities
- **Compliance Reporting**: Generate compliance reports and dashboards

### Background Processing
- **Job Queue**: Robust background job processing with Bull/BullMQ
- **Inventory Processing**: Automated inventory collection and processing
- **Vendor Sync**: Scheduled vendor data synchronization
- **Autofix**: Automated vulnerability remediation

### Dashboard & Analytics
- **Real-time Dashboard**: Overview of infrastructure health and compliance
- **Compliance Metrics**: Track compliance scores and remediation progress
- **Vulnerability Analytics**: Analyze vulnerability trends and patterns
- **EOL Monitoring**: Track end-of-life items and migration planning

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│    │  Express Backend│    │   MongoDB       │
│   (TypeScript)  │◄──►│   (TypeScript)  │◄──►│   Database      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐
                       │   Redis Queue   │
                       │   (Bull/BullMQ) │
                       └─────────────────┘
```

## 🛠️ Technology Stack

### Backend
- **Node.js** with TypeScript
- **Express.js** for RESTful APIs
- **MongoDB** with Mongoose ODM
- **Redis** with Bull/BullMQ for job processing
- **JWT** for authentication
- **Pino** for structured logging
- **Zod** for schema validation
- **Vitest** for testing

### Frontend
- **React** with TypeScript
- **Material-UI** for UI components
- **React Router** for navigation
- **Axios** for API communication
- **React Testing Library** for testing

### DevOps & Deployment
- **Docker** for containerization
- **Docker Compose** for local development
- **Nginx** for reverse proxy and SSL termination
- **GitHub Actions** for CI/CD
- **Trivy** for security scanning

## 📋 Prerequisites

- Node.js 18+
- MongoDB 6.0+
- Redis 7.0+
- Docker & Docker Compose (for containerized deployment)

## 🚀 Quick Start

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd infra-mgmt-mern-starter_02Aug2025
   ```

2. **Start MongoDB and Redis**
   ```bash
   # Using Docker Compose
   docker-compose up -d mongodb redis
   
   # Or install locally
   # MongoDB: https://docs.mongodb.com/manual/installation/
   # Redis: https://redis.io/download
   ```

3. **Setup Backend**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   npm start
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001/api
   - API Documentation: http://localhost:3001/api/docs

### Production Deployment

1. **Using Docker Compose**
   ```bash
   docker-compose up -d
   ```

2. **Using Docker**
   ```bash
   docker build -t infra-mgmt .
   docker run -p 3001:3001 infra-mgmt
   ```

3. **Environment Variables**
   ```bash
   # Required environment variables
   MONGODB_URI=mongodb://admin:password@localhost:27017/infra_mgmt
   REDIS_URL=redis://localhost:6379
   JWT_SECRET=your-super-secret-jwt-key
   PORT=3001
   NODE_ENV=production
   ```

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/logout` - User logout

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Applications
- `GET /api/applications` - List applications
- `POST /api/applications` - Create application
- `GET /api/applications/:id` - Get application
- `PUT /api/applications/:id` - Update application
- `DELETE /api/applications/:id` - Delete application

### Hardening
- `POST /api/hardening/run` - Start hardening run
- `GET /api/hardening/runs` - List hardening runs
- `GET /api/hardening/runs/:id` - Get hardening run details

### Scanning
- `POST /api/scanning/run` - Start security scan
- `GET /api/scanning/runs` - List scan runs
- `GET /api/scanning/runs/:id` - Get scan run details

### Jobs
- `POST /api/jobs/inventory` - Start inventory job
- `POST /api/jobs/vendor-sync` - Start vendor sync job
- `POST /api/jobs/patch-management` - Start patch management job
- `GET /api/jobs/stats` - Get job statistics

### Dashboard
- `GET /api/dashboard/overview` - Get dashboard overview
- `GET /api/dashboard/compliance` - Get compliance metrics
- `GET /api/dashboard/vulnerabilities` - Get vulnerability metrics
- `GET /api/dashboard/eol` - Get EOL metrics

## 🔧 Configuration

### Backend Configuration

Create a `.env` file in the backend directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/infra_mgmt
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# Server
PORT=3001
NODE_ENV=development

# Logging
LOG_LEVEL=info

# Security
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Vendor APIs (optional)
REDHAT_API_KEY=your-redhat-api-key
VMWARE_API_KEY=your-vmware-api-key
MICROSOFT_API_KEY=your-microsoft-api-key
```

### Frontend Configuration

Create a `.env` file in the frontend directory:

```env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_ENVIRONMENT=development
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test                    # Run tests
npm run test:coverage      # Run tests with coverage
npm run test:watch         # Run tests in watch mode
```

### Frontend Tests
```bash
cd frontend
npm test                   # Run tests
npm run test:coverage      # Run tests with coverage
npm run test:watch         # Run tests in watch mode
```

### E2E Tests
```bash
npm run test:e2e          # Run end-to-end tests
```

## 📊 Monitoring & Logging

### Logging
- Structured logging with Pino
- Request ID tracking
- Error logging with stack traces
- Performance monitoring

### Health Checks
- `GET /api/health` - Application health check
- `GET /api/health/detailed` - Detailed health status

### Metrics
- Request/response metrics
- Database connection status
- Job queue metrics
- Error rates and response times

## 🔒 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Rate limiting
- CORS protection
- Input validation with Zod
- SQL injection prevention
- XSS protection
- CSRF protection

## 🚀 Deployment

### Docker Deployment

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

2. **Custom configuration**
   ```bash
   # Create production environment file
   cp .env.example .env.production
   
   # Update environment variables
   docker-compose -f docker-compose.yml --env-file .env.production up -d
   ```

### Kubernetes Deployment

1. **Apply Kubernetes manifests**
   ```bash
   kubectl apply -f k8s/
   ```

2. **Monitor deployment**
   ```bash
   kubectl get pods -n infra-mgmt
   kubectl logs -f deployment/infra-mgmt-app
   ```

### CI/CD Pipeline

The project includes a GitHub Actions workflow that:
- Runs tests on pull requests
- Builds and pushes Docker images
- Deploys to staging/production environments
- Performs security scans
- Generates coverage reports

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript strict mode
- Write comprehensive tests
- Use conventional commits
- Follow the project's coding standards
- Update documentation for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Wiki](link-to-wiki)
- **Issues**: [GitHub Issues](link-to-issues)
- **Discussions**: [GitHub Discussions](link-to-discussions)
- **Email**: support@infra-mgmt.com

## 🙏 Acknowledgments

- [Material-UI](https://mui.com/) for the UI components
- [Bull](https://github.com/OptimalBits/bull) for job queue management
- [Pino](https://getpino.io/) for structured logging
- [Zod](https://zod.dev/) for schema validation
- [Vitest](https://vitest.dev/) for testing framework 