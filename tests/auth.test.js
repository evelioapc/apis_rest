const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');

// Mock user data
const mockUser = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'Test123!',
  firstName: 'Test',
  lastName: 'User'
};

describe('Auth Routes', () => {
  beforeAll(async () => {
    // Connect to test database
    await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/koa-rest-api-test');
  });

  beforeEach(async () => {
    // Clean up database before each test
    await User.deleteMany({});
  });

  afterAll(async () => {
    // Clean up and close connection
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  describe('POST /api/auth/register', () => {
    test('should register a new user successfully', async () => {
      const response = await request(app.callback())
        .post('/api/auth/register')
        .send(mockUser)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'User registered successfully');
      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('email', mockUser.email);
      expect(response.body.user).not.toHaveProperty('password');
    });

    test('should return validation error for invalid data', async () => {
      const invalidUser = {
        username: 'ab', // too short
        email: 'invalid-email',
        password: '123' // too short and weak
      };

      const response = await request(app.callback())
        .post('/api/auth/register')
        .send(invalidUser)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation Error');
      expect(response.body).toHaveProperty('details');
    });

    test('should return conflict error for duplicate email', async () => {
      // Create user first
      await request(app.callback())
        .post('/api/auth/register')
        .send(mockUser);

      // Try to create user with same email
      const response = await request(app.callback())
        .post('/api/auth/register')
        .send({
          ...mockUser,
          username: 'differentuser'
        })
        .expect(409);

      expect(response.body).toHaveProperty('error', 'User already exists');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a user for login tests
      await request(app.callback())
        .post('/api/auth/register')
        .send(mockUser);
    });

    test('should login successfully with valid credentials', async () => {
      const response = await request(app.callback())
        .post('/api/auth/login')
        .send({
          email: mockUser.email,
          password: mockUser.password
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body).toHaveProperty('token');
      expect(response.body.user).toHaveProperty('email', mockUser.email);
    });

    test('should return error for invalid credentials', async () => {
      const response = await request(app.callback())
        .post('/api/auth/login')
        .send({
          email: mockUser.email,
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });

    test('should return error for non-existent user', async () => {
      const response = await request(app.callback())
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password'
        })
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });
  });

  describe('POST /api/auth/logout', () => {
    test('should logout successfully', async () => {
      const response = await request(app.callback())
        .post('/api/auth/logout')
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Logout successful');
    });
  });
});
