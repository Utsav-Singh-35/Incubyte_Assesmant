const request = require('supertest');
const app = require('../src/app');

describe('Health Check & Base API', () => {
  test('GET /api/health returns 200 and service status', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(
      expect.objectContaining({
        status: 'ok',
        timestamp: expect.any(String)
      })
    );
  });

  test('GET /api/unknown-route returns 404 JSON error', async () => {
    const res = await request(app).get('/api/unknown-route');

    expect(res.status).toBe(404);
    expect(res.body).toEqual(
      expect.objectContaining({
        message: 'Route not found'
      })
    );
  });
});
