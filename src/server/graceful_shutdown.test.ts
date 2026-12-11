import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { server, setDraining } from './index';

describe('Server Graceful Shutdown & Drain Gate', () => {
  beforeEach(() => {
    setDraining(false);
  });

  afterEach(() => {
    setDraining(false);
  });

  it('processes operational requests normally when server is not draining', async () => {
    const res = await server.inject({
      method: 'GET',
      url: '/api/story/status'
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.location).toBe('聖都醫務室');
  });

  it('responds with 503 SERVICE_DRAINING for operational requests when server is draining', async () => {
    setDraining(true);
    const res = await server.inject({
      method: 'GET',
      url: '/api/story/status'
    });
    expect(res.statusCode).toBe(503);
    const body = JSON.parse(res.body);
    expect(body).toEqual({
      error: 'SERVICE_DRAINING'
    });
  });

  it('reports draining status on /api/health when server is draining', async () => {
    setDraining(true);
    const res = await server.inject({
      method: 'GET',
      url: '/api/health'
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.status).toBe('draining');
    expect(body.version).toBe('0.8.0');
  });
});
