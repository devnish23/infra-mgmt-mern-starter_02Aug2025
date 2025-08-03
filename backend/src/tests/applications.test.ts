import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../index';
import { Application, Project } from '../models';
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
  await Project.deleteMany({});
  await User.deleteMany({});
});

describe('Applications API', () => {
  let authToken: string;
  let testUser: any;
  let testProject: any;

  beforeEach(async () => {
    // Create a test user with admin role
    testUser = new User({
      email: 'test@example.com',
      password: 'password123',
      roles: ['admin'],
    });
    await testUser.save();
    authToken = generateToken(testUser);

    testProject = await Project.create({
      name: 'Test Project',
      ownerId: 'user123',
      tags: ['test'],
    });
  });

  const validApplication = {
    projectId: '',
    vendorKey: 'redhat' as const,
    name: 'Test Application',
    product: 'RHEL',
    version: '8.5',
    env: 'nonprod' as const,
    notes: 'Test application for testing',
  };

  describe('POST /api/applications', () => {
    it('should create a new application', async () => {
      const appData = { ...validApplication, projectId: testProject._id.toString() };

      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${authToken}`)
        .send(appData)
        .expect(201);

      expect(response.body).toMatchObject({
        name: appData.name,
        product: appData.product,
        version: appData.version,
        vendorKey: appData.vendorKey,
        env: appData.env,
      });
      expect(response.body._id).toBeDefined();
      expect(response.body.createdAt).toBeDefined();
    });

    it('should return 400 for invalid application data', async () => {
      const response = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: '' }) // Missing required fields
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/applications', () => {
    it('should return all applications', async () => {
      // Create test applications
      await Application.create([
        {
          projectId: testProject._id.toString(),
          vendorKey: 'redhat',
          name: 'App 1',
          product: 'RHEL',
          version: '8.5',
          env: 'prod',
        },
        {
          projectId: testProject._id.toString(),
          vendorKey: 'vmware',
          name: 'App 2',
          product: 'vCenter',
          version: '7.0',
          env: 'nonprod',
        },
      ]);

      const response = await request(app)
        .get('/api/applications')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      const appNames = response.body.map((a: any) => a.name).sort();
      expect(appNames).toEqual(['App 1', 'App 2']);
    });

    it('should filter applications by projectId', async () => {
      const project2 = await Project.create({
        name: 'Project 2',
        ownerId: 'user456',
        tags: ['prod'],
      });

      await Application.create([
        {
          projectId: testProject._id.toString(),
          vendorKey: 'redhat',
          name: 'App 1',
          product: 'RHEL',
          version: '8.5',
          env: 'prod',
        },
        {
          projectId: project2._id.toString(),
          vendorKey: 'vmware',
          name: 'App 2',
          product: 'vCenter',
          version: '7.0',
          env: 'nonprod',
        },
      ]);

      const response = await request(app)
        .get(`/api/applications?projectId=${testProject._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].projectId).toBe(testProject._id.toString());
    });
  });

  describe('GET /api/applications/:id', () => {
    it('should return a specific application', async () => {
      const application = await Application.create({
        ...validApplication,
        projectId: testProject._id.toString(),
      });

      const response = await request(app)
        .get(`/api/applications/${application._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body._id).toBe(application._id.toString());
      expect(response.body.name).toBe(validApplication.name);
    });

    it('should return 404 for non-existent application', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/applications/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.error.code).toBe('NOT_FOUND');
    });
  });

  describe('PUT /api/applications/:id', () => {
    it('should update an application', async () => {
      const application = await Application.create({
        ...validApplication,
        projectId: testProject._id.toString(),
      });

      const updateData = { 
        name: 'Updated Application', 
        version: '8.6',
        env: 'prod' as const,
      };

      const response = await request(app)
        .put(`/api/applications/${application._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.version).toBe(updateData.version);
      expect(response.body.env).toBe(updateData.env);
    });
  });

  describe('DELETE /api/applications/:id', () => {
    it('should delete an application', async () => {
      const application = await Application.create({
        ...validApplication,
        projectId: testProject._id.toString(),
      });

      await request(app)
        .delete(`/api/applications/${application._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);

      // Verify application is deleted
      const deletedApplication = await Application.findById(application._id);
      expect(deletedApplication).toBeNull();
    });
  });
}); 