import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../index';
import { Application, Project, User } from '../models';
import { generateToken } from '../lib/auth';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Application.deleteMany({});
  await Project.deleteMany({});
  await User.deleteMany({});
});

describe('Jobs API', () => {
  let authToken: string;
  let testUser: any;
  let testApplication: any;

  beforeEach(async () => {
    // Create a test user with maintainer role (needed for vendor-sync and patch-management)
    testUser = new User({
      email: 'test@example.com',
      password: 'password123',
      roles: ['maintainer'],
    });
    await testUser.save();
    authToken = generateToken(testUser);

    // Create a test application
    testApplication = await Application.create({
      vendorKey: 'redhat',
      name: 'Test Application',
      product: 'RHEL',
      version: '8.5',
      env: 'prod',
    });
  });

  describe('POST /api/jobs/inventory', () => {
    const validInventoryData = {
      hostname: 'test-server-01',
      os: 'RHEL 8.5',
      apps: [
        {
          vendorKey: 'redhat',
          product: 'RHEL',
          version: '8.5',
          notes: 'Production server',
        },
        {
          vendorKey: 'vmware',
          product: 'vCenter',
          version: '7.0.3',
          notes: 'Virtualization platform',
        },
      ],
    };

    it('should submit inventory processing job successfully', async () => {
      const response = await request(app)
        .post('/api/jobs/inventory')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validInventoryData)
        .expect(202);

      expect(response.body.message).toBe('Inventory processing job submitted');
      expect(response.body.jobId).toBeDefined();
      expect(response.body.status).toBe('queued');
    });

    it('should return 400 for invalid inventory data', async () => {
      const invalidData = {
        hostname: '',
        os: 'RHEL 8.5',
        apps: [],
      };

      const response = await request(app)
        .post('/api/jobs/inventory')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/jobs/inventory')
        .send(validInventoryData)
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('POST /api/jobs/vendor-sync', () => {
    const validVendorSyncData = {
      vendorKey: 'redhat',
    };

    it('should submit vendor sync job successfully', async () => {
      const response = await request(app)
        .post('/api/jobs/vendor-sync')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validVendorSyncData)
        .expect(202);

      expect(response.body.message).toBe('Vendor sync job submitted');
      expect(response.body.jobId).toBeDefined();
      expect(response.body.status).toBe('queued');
    });

    it('should return 400 for invalid vendor sync data', async () => {
      const invalidData = {
        vendorKey: '',
      };

      const response = await request(app)
        .post('/api/jobs/vendor-sync')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/jobs/security-scan', () => {
    const validSecurityScanData = {
      applicationId: '',
      scanType: 'vulnerability' as const,
    };

    beforeEach(async () => {
      validSecurityScanData.applicationId = testApplication._id.toString();
    });

    it('should submit security scan job successfully', async () => {
      const response = await request(app)
        .post('/api/jobs/security-scan')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validSecurityScanData)
        .expect(202);

      expect(response.body.message).toBe('Security scan job submitted');
      expect(response.body.jobId).toBeDefined();
      expect(response.body.status).toBe('queued');
    });

    it('should return 400 for invalid security scan data', async () => {
      const invalidData = {
        applicationId: '',
        scanType: 'invalid' as any,
      };

      const response = await request(app)
        .post('/api/jobs/security-scan')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/jobs/patch-management', () => {
    const validPatchManagementData = {
      applicationId: '',
      patchType: 'security' as const,
    };

    beforeEach(async () => {
      validPatchManagementData.applicationId = testApplication._id.toString();
    });

    it('should submit patch management job successfully', async () => {
      const response = await request(app)
        .post('/api/jobs/patch-management')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validPatchManagementData)
        .expect(202);

      expect(response.body.message).toBe('Patch management job submitted');
      expect(response.body.jobId).toBeDefined();
      expect(response.body.status).toBe('queued');
    });

    it('should return 400 for invalid patch management data', async () => {
      const invalidData = {
        applicationId: '',
        patchType: 'invalid' as any,
      };

      const response = await request(app)
        .post('/api/jobs/patch-management')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/jobs/autofix', () => {
    const validAutofixData = {
      scanRunId: new mongoose.Types.ObjectId().toString(),
      fixType: 'automatic' as const,
    };

    it('should submit autofix job successfully', async () => {
      const response = await request(app)
        .post('/api/jobs/autofix')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validAutofixData)
        .expect(202);

      expect(response.body.message).toBe('Autofix job submitted');
      expect(response.body.jobId).toBeDefined();
      expect(response.body.status).toBe('queued');
    });

    it('should return 400 for invalid autofix data', async () => {
      const invalidData = {
        scanRunId: '',
        fixType: 'invalid' as any,
      };

      const response = await request(app)
        .post('/api/jobs/autofix')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/jobs/status/:queueName/:jobId', () => {
    it('should return 404 for non-existent job', async () => {
      const response = await request(app)
        .get('/api/jobs/status/inventory/999999')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.error.code).toBe('NOT_FOUND');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/jobs/status/inventory/999999')
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });

  describe('GET /api/jobs/stats', () => {
    it('should return queue statistics', async () => {
      const response = await request(app)
        .get('/api/jobs/stats')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.stats).toBeDefined();
      expect(response.body.timestamp).toBeDefined();
      
      // Check that all queue types are present
      expect(response.body.stats.inventory).toBeDefined();
      expect(response.body.stats.vendorSync).toBeDefined();
      expect(response.body.stats.securityScan).toBeDefined();
      expect(response.body.stats.patchManagement).toBeDefined();
      expect(response.body.stats.autofix).toBeDefined();
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/jobs/stats')
        .expect(401);

      expect(response.body.error.code).toBe('UNAUTHORIZED');
    });
  });
}); 