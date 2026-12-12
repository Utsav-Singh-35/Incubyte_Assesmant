const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../src/config/db');

describe('Database Connection Utility', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
  });

  afterEach(async () => {
    await disconnectDB();
  });

  afterAll(async () => {
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  test('throws a clear error when MONGODB_URI is not provided', async () => {
    const originalUri = process.env.MONGODB_URI;
    delete process.env.MONGODB_URI;

    await expect(connectDB('')).rejects.toThrow('MONGODB_URI is not defined');

    if (originalUri !== undefined) {
      process.env.MONGODB_URI = originalUri;
    }
  });

  test('connects to MongoDB successfully with a valid URI', async () => {
    const uri = mongoServer.getUri();
    const conn = await connectDB(uri);

    expect(conn).toBeDefined();
    expect(mongoose.connection.readyState).toBe(1);
  });

  test('reuses cached connection on subsequent calls', async () => {
    const uri = mongoServer.getUri();
    const firstConn = await connectDB(uri);
    const secondConn = await connectDB(uri);

    expect(secondConn).toBe(firstConn);
    expect(mongoose.connection.readyState).toBe(1);
  });
});
