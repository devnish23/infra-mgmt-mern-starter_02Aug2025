import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../index';
import { Project } from '../models';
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
  await Project.deleteMany({});
  await User.deleteMany({});
});

describe('Projects API', () => {
  let authToken: string;
  let testUser: any;

  beforeEach(async () => {
    // Create a test user with admin role
    testUser = new User({
      email: 'test@example.com',
      password: 'password123',
      roles: ['admin'],
    });
    await testUser.save();
    authToken = generateToken(testUser);
  });

  const validProject = {
    name: 'Test Project',
    ownerId: 'user123',
    tags: ['test', 'infrastructure'],
  };

  describe('POST /api/projects', () => {
    it('should create a new project', async () => {
      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(validProject)
        .expect(201);

      expect(response.body).toMatchObject({
        name: validProject.name,
        ownerId: validProject.ownerId,
        tags: validProject.tags,
      });
      expect(response.body._id).toBeDefined();
      expect(response.body.createdAt).toBeDefined();
    });

    it('should return 400 for invalid project data', async () => {
      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: '' }) // Missing required fields
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/projects', () => {
    it('should return all projects', async () => {
      // Create test projects
      await Project.create([
        { name: 'Project 1', ownerId: 'user1', tags: ['prod'] },
        { name: 'Project 2', ownerId: 'user2', tags: ['test'] },
      ]);

      const response = await request(app)
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      const projectNames = response.body.map((p: any) => p.name).sort();
      expect(projectNames).toEqual(['Project 1', 'Project 2']);
    });

    it('should filter projects by ownerId', async () => {
      await Project.create([
        { name: 'Project 1', ownerId: 'user1', tags: ['prod'] },
        { name: 'Project 2', ownerId: 'user2', tags: ['test'] },
      ]);

      const response = await request(app)
        .get('/api/projects?ownerId=user1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].ownerId).toBe('user1');
    });
  });

  describe('GET /api/projects/:id', () => {
    it('should return a specific project', async () => {
      const project = await Project.create(validProject);

      const response = await request(app)
        .get(`/api/projects/${project._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body._id).toBe(project._id.toString());
      expect(response.body.name).toBe(validProject.name);
    });

    it('should return 404 for non-existent project', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/api/projects/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.error.code).toBe('NOT_FOUND');
    });
  });

  describe('PUT /api/projects/:id', () => {
    it('should update a project', async () => {
      const project = await Project.create(validProject);
      const updateData = { name: 'Updated Project', tags: ['updated'] };

      const response = await request(app)
        .put(`/api/projects/${project._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.name).toBe(updateData.name);
      expect(response.body.tags).toEqual(updateData.tags);
    });
  });

  describe('DELETE /api/projects/:id', () => {
    it('should delete a project', async () => {
      const project = await Project.create(validProject);

      await request(app)
        .delete(`/api/projects/${project._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);

      // Verify project is deleted
      const deletedProject = await Project.findById(project._id);
      expect(deletedProject).toBeNull();
    });
  });
}); 