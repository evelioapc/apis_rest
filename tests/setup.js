// Test setup file
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.MONGODB_URI = 'mongodb://localhost:27017/koa-rest-api-test';

// Increase timeout for database operations
jest.setTimeout(30000);
