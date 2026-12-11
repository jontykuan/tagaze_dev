import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import { mcpRoutes } from './mcpRoute';

describe('Slice 04: Fastify MCP Route Specification', () => {
  const buildServer = async () => {
    const server = Fastify();
    await server.register(mcpRoutes);
    return server;
  };

  it('should handle MCP initialize handshake via POST /mcp', async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: 'POST',
      url: '/mcp',
      payload: {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: { protocolVersion: '2024-11-05', clientInfo: { name: 'test-client', version: '1.0' } }
      }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.jsonrpc).toBe('2.0');
    expect(body.result?.serverInfo?.name).toContain('TAGAZE');
    expect(body.result?.capabilities?.tools).toBeDefined();
  });

  it('should handle tools/list via POST /mcp and filter by role', async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: 'POST',
      url: '/mcp',
      payload: {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/list'
      }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.result?.tools?.length).toBe(14);
  });

  it('should handle tools/call via POST /mcp for game_get_affordances', async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: 'POST',
      url: '/mcp',
      payload: {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'game_get_affordances',
          arguments: {}
        }
      }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.result?.content?.[0]?.text).toContain('Ankala City');
  });
});
