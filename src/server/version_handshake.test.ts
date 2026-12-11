import { describe, it, expect } from 'vitest';
import { server } from './index';

describe('Fastify Version Handshake & Health Endpoint', () => {
  it('GET /api/version returns version metadata and status ok', async () => {
    const res = await server.inject({
      method: 'GET',
      url: '/api/version'
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body).toEqual({
      appVersion: '0.8.0',
      dataVersion: '20261029.01',
      status: 'ok'
    });
  });

  it('GET /api/health includes 0.8.0 version metadata', async () => {
    const res = await server.inject({
      method: 'GET',
      url: '/api/health'
    });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.version).toBe('0.8.0');
    expect(body.dataVersion).toBe('20261029.01');
    expect(body.status).toBe('ok');
  });

  it('returns 426 UPGRADE_REQUIRED for incompatible X-Client-Version', async () => {
    const res = await server.inject({
      method: 'GET',
      url: '/api/story/status',
      headers: {
        'x-client-version': '0.7.0'
      }
    });
    expect(res.statusCode).toBe(426);
    const body = JSON.parse(res.body);
    expect(body).toEqual({
      error: 'UPGRADE_REQUIRED',
      requiredVersion: '0.8.0'
    });
  });

  it('succeeds normally when version headers are omitted', async () => {
    const res = await server.inject({
      method: 'GET',
      url: '/api/story/status'
    });
    expect(res.statusCode).toBe(200);
  });

  it('succeeds with X-Data-Update-Notice header for outdated X-Data-Version', async () => {
    const res = await server.inject({
      method: 'GET',
      url: '/api/story/status',
      headers: {
        'x-client-version': '0.8.0',
        'x-data-version': '20261001.01'
      }
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers['x-data-update-notice']).toBe('DATA_OUTDATED');
  });
});
