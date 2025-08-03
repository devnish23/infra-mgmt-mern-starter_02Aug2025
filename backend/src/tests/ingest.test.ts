import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../index';
import { Application, VersionState } from '../models';
import { User } from '../models/User';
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
  await VersionState.deleteMany({});
  await User.deleteMany({});
});

describe('Ingest API', () => {
  let authToken: string;
  let testUser: any;

  beforeEach(async () => {
    // Create a test user with operator role
    testUser = new User({
      email: 'test@example.com',
      password: 'password123',
      roles: ['operator'],
    });
    await testUser.save();
    authToken = generateToken(testUser);
  });

  const validInventory = {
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

  describe('POST /api/ingest/offline', () => {
    it('should process offline inventory successfully', async () => {
      const response = await request(app)
        .post('/api/ingest/offline')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validInventory)
        .expect(202);

      expect(response.body.message).toBe('Offline inventory processing started');
      expect(response.body.jobId).toBeDefined();
      expect(response.body.status).toBe('queued');
    });

    it('should submit job for background processing', async () => {
      const response = await request(app)
        .post('/api/ingest/offline')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validInventory)
        .expect(202);

      expect(response.body.message).toBe('Offline inventory processing started');
      expect(response.body.jobId).toBeDefined();
      expect(response.body.status).toBe('queued');
    });

    it('should return 400 for invalid inventory data', async () => {
      const invalidInventory = {
        hostname: '',
        os: 'RHEL 8.5',
        apps: [],
      };

      const response = await request(app)
        .post('/api/ingest/offline')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidInventory)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle duplicate applications gracefully', async () => {
      // First upload
      await request(app)
        .post('/api/ingest/offline')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validInventory)
        .expect(202);

      // Second upload with same data
      const response = await request(app)
        .post('/api/ingest/offline')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validInventory)
        .expect(202);

      expect(response.body.jobId).toBeDefined();
      expect(response.body.status).toBe('queued');
    });
  });
}); 