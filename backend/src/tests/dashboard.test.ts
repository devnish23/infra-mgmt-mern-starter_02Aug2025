import request from 'supertest';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import app from '../index';
import { User } from '../models';
import jwt from 'jsonwebtoken';

describe('Dashboard API', () => {
  let authToken: string;
  let testUser: any;

  beforeEach(async () => {
    // Create test user
    testUser = await User.create({
      email: 'dashboard-test@example.com',
      password: 'testpassword123',
      roles: ['admin'],
    });

    // Generate auth token
    authToken = jwt.sign(
      { userId: testUser._id, email: testUser.email, roles: testUser.roles },
      process.env['JWT_SECRET'] || 'test-secret',
      { expiresIn: '1h' }
    );
  }, 10000);

  afterEach(async () => {
    // Clean up test data
    await User.deleteMany({ email: 'dashboard-test@example.com' });
  });

  describe('GET /api/dashboard/overview', () => {
    it('should return dashboard overview', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('summary');
      expect(response.body.summary).toHaveProperty('totalApplications');
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/dashboard/overview')
        .expect(401);
    });
  });

  describe('GET /api/dashboard/compliance', () => {
    it('should return compliance dashboard', async () => {
      const response = await request(app)
        .get('/api/dashboard/compliance')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('summary');
      expect(response.body.summary).toHaveProperty('totalRuns');
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/dashboard/compliance')
        .expect(401);
    });
  });

  describe('GET /api/dashboard/vulnerabilities', () => {
    it('should return vulnerabilities dashboard', async () => {
      const response = await request(app)
        .get('/api/dashboard/vulnerabilities')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('summary');
      expect(response.body.summary).toHaveProperty('totalVulnerabilities');
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/dashboard/vulnerabilities')
        .expect(401);
    });
  });

  describe('GET /api/dashboard/eol', () => {
    it('should return EOL dashboard', async () => {
      const response = await request(app)
        .get('/api/dashboard/eol')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('summary');
      expect(response.body.summary).toHaveProperty('totalProducts');
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .get('/api/dashboard/eol')
        .expect(401);
    });
  });
}); 