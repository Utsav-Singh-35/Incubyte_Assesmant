const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');
const { requireAdmin } = require('../src/middlewares/authMiddleware');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./helpers/testDb');

describe('Authentication API & Middleware', () => {
  beforeAll(async () => {
    await setupTestDB();
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  describe('POST /api/auth/register', () => {
    test('registers a new user, hashes password, and returns JWT token', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Alice Johnson',
        email: '  Alice@Example.com ',
        password: 'password123'
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: 'Alice Johnson',
          email: 'alice@example.com',
          role: 'user'
        })
      );
      expect(res.body.user.password).toBeUndefined();
      expect(res.body.user.passwordHash).toBeUndefined();

      const savedUser = await User.findOne({ email: 'alice@example.com' });
      expect(savedUser).not.toBeNull();
      expect(savedUser.passwordHash).not.toBe('password123');
    });

    test('prevents self-assignment of admin role during public registration', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Sneaky User',
        email: 'sneaky@example.com',
        password: 'password123',
        role: 'admin'
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    test('rejects duplicate email registration with 409 Conflict', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'password123'
      });

      const duplicate = await request(app).post('/api/auth/register').send({
        name: 'Alice Duplicate',
        email: 'ALICE@example.com',
        password: 'password456'
      });

      expect(duplicate.status).toBe(409);
      expect(duplicate.body.message).toMatch(/already exists/i);
    });

    test('rejects invalid registration payload (missing fields, bad email, short password)', async () => {
      const missingFields = await request(app).post('/api/auth/register').send({
        email: 'alice@example.com'
      });
      expect(missingFields.status).toBe(400);

      const badEmail = await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'not-an-email',
        password: 'password123'
      });
      expect(badEmail.status).toBe(400);

      const shortPassword = await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: '123'
      });
      expect(shortPassword.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Bob Smith',
        email: 'bob@example.com',
        password: 'secret123'
      });
    });

    test('logs in an existing user with valid credentials and returns JWT', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'BOB@example.com',
        password: 'secret123'
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toEqual(
        expect.objectContaining({
          name: 'Bob Smith',
          email: 'bob@example.com',
          role: 'user'
        })
      );
      expect(res.body.user.passwordHash).toBeUndefined();

      const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
      expect(decoded.sub).toBe(res.body.user.id);
      expect(decoded.role).toBe('user');
    });

    test('rejects invalid password with 401 Unauthorized', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com',
        password: 'wrongpassword'
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/invalid/i);
    });

    test('rejects unknown email with 401 Unauthorized', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'nobody@example.com',
        password: 'secret123'
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/invalid/i);
    });

    test('rejects missing credentials with 400 Bad Request', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'bob@example.com'
      });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/auth/me & Authorization Guards', () => {
    test('returns current user when given a valid Bearer JWT', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Carol',
        email: 'carol@example.com',
        password: 'password123'
      });

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${regRes.body.token}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toEqual(
        expect.objectContaining({
          email: 'carol@example.com',
          name: 'Carol',
          role: 'user'
        })
      );
    });

    test('returns 401 when Authorization header is missing or token is invalid', async () => {
      const noToken = await request(app).get('/api/auth/me');
      expect(noToken.status).toBe(401);

      const badToken = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(badToken.status).toBe(401);
    });

    test('requireAdmin passes 403 error for non-admin users and allows admin users', () => {
      const nextUser = jest.fn();
      requireAdmin({ user: { role: 'user' } }, {}, nextUser);
      expect(nextUser).toHaveBeenCalledWith(
        expect.objectContaining({ statusCode: 403 })
      );

      const nextAdmin = jest.fn();
      requireAdmin({ user: { role: 'admin' } }, {}, nextAdmin);
      expect(nextAdmin).toHaveBeenCalledWith();
    });
  });
});
