# Infra Management Backend

A Node.js/Express backend for the Infra Management platform with patch management, CIS hardening, and security scanning capabilities.

## Features Implemented

### Data Models
- **Users**: Authentication and role-based access control
- **Projects**: Organization of applications and resources
- **Applications**: Vendor applications with version tracking
- **PatchFacts**: Patch information from vendors
- **VersionState**: Application version state tracking
- **EolFacts**: End-of-life information
- **HardenRuns**: CIS hardening results
- **ScanRuns**: Security scan results
- **AutofixRuns**: Automated fix execution logs
- **Jobs**: Background job management
- **AuditLogs**: Audit trail for all changes

### API Endpoints

#### Projects
- `GET /api/projects` - List projects with filtering
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

#### Applications
- `GET /api/applications` - List applications with filtering
- `POST /api/applications` - Create new application
- `GET /api/applications/:id` - Get application by ID
- `PUT /api/applications/:id` - Update application
- `DELETE /api/applications/:id` - Delete application

#### Ingest
- `POST /api/ingest/offline` - Upload offline inventory JSON

#### Background Jobs
- `POST /api/jobs/inventory` - Submit inventory processing job
- `POST /api/jobs/vendor-sync` - Submit vendor sync job
- `POST /api/jobs/security-scan` - Submit security scan job
- `POST /api/jobs/patch-management` - Submit patch management job
- `POST /api/jobs/autofix` - Submit autofix job
- `GET /api/jobs/status/:queueName/:jobId` - Get job status
- `GET /api/jobs/stats` - Get queue statistics

#### Hardening
- `POST /api/hardening/run` - Submit hardening job
- `GET /api/hardening/runs` - List hardening runs
- `GET /api/hardening/runs/:id` - Get hardening run details
- `POST /api/hardening/runs/:id/remediate` - Remediate failed findings

#### Security Scanning
- `POST /api/scanning/run` - Submit security scan job
- `GET /api/scanning/runs` - List scan runs
- `GET /api/scanning/runs/:id` - Get scan run details
- `POST /api/scanning/runs/:id/retry` - Retry failed scan
- `GET /api/scanning/vulnerabilities` - Get aggregated vulnerabilities

### Vendor Connectors
- **MockVendorConnector**: Test implementation for development
- **RedHatConnector**: Red Hat security data integration
- **VMwareConnector**: VMware security advisories integration
- **MicrosoftConnector**: Microsoft Security Response Center integration
- **VendorConnector Interface**: Standard interface for vendor integrations

## Technology Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Validation**: Zod schema validation
- **Logging**: Pino structured logging
- **Testing**: Vitest with Supertest
- **Security**: Helmet, CORS, rate limiting
- **Background Jobs**: Bull/BullMQ with Redis
- **Hardening**: CIS compliance checks and remediation
- **Security Scanning**: Nmap, dependency, and configuration scanning

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or cloud)
- Redis (for background job queues)
- Nmap (for security scanning)

### Installation

```bash
npm install
```

### Development

```bash
# Start development server
npm run dev

# Run tests
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

### Environment Variables

```bash
PORT=4000
MONGODB_URI=mongodb://localhost:27017/infra-mgmt
REDIS_URL=redis://localhost:6379
LOG_LEVEL=info
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## API Examples

### Create a Project
```bash
curl -X POST http://localhost:4000/api/projects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production Infrastructure",
    "ownerId": "user123",
    "tags": ["prod", "critical"]
  }'
```

### Create an Application
```bash
curl -X POST http://localhost:4000/api/applications \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": "project-id",
    "vendorKey": "redhat",
    "name": "Production RHEL Server",
    "product": "RHEL",
    "version": "8.5",
    "env": "prod",
    "notes": "Critical production server"
  }'
```

### Upload Offline Inventory
```bash
curl -X POST http://localhost:4000/api/ingest/offline \
  -H "Content-Type: application/json" \
  -d '{
    "hostname": "server-01",
    "os": "RHEL 8.5",
    "apps": [
      {
        "vendorKey": "redhat",
        "product": "RHEL",
        "version": "8.5",
        "notes": "Production server"
      }
    ]
  }'
```

### Submit Background Job
```bash
curl -X POST http://localhost:4000/api/jobs/security-scan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "applicationId": "app-id",
    "scanType": "vulnerability"
  }'
```

### Check Job Status
```bash
curl -X GET http://localhost:4000/api/jobs/status/securityScan/job-id \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Testing

The backend includes comprehensive tests covering:
- CRUD operations for projects and applications
- Offline inventory ingestion
- Input validation
- Error handling

Run tests with:
```bash
npm test
```

## Architecture

### Directory Structure
```
src/
├── models/          # Mongoose schemas
├── routes/          # Express route handlers
├── lib/             # Utilities (logging, errors, validation)
├── connectors/      # Vendor integrations
├── jobs/            # Background job processors
└── tests/           # Test files
```

### Key Design Principles
- **Single source of truth**: MongoDB is authoritative for all data
- **Structured logging**: All operations include requestId and context
- **Input validation**: Zod schemas ensure data integrity
- **Error handling**: Consistent error responses with codes
- **TypeScript strict mode**: Full type safety
- **Test coverage**: Unit tests for all endpoints

## Next Steps

1. **Frontend Development**: Build React frontend with dashboard and management UI
2. **Production Deployment**: Docker containerization and deployment scripts
3. **Advanced Features**: Advanced reporting, compliance tracking, and automation
4. **Integration**: CI/CD pipeline integration and monitoring
