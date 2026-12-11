import { describe, it, expect } from 'vitest';
import Fastify from 'fastify';
import { mcpRoutes } from './mcpRoute';

describe('Slice 04: Fastify MCP Route Specification (Step 8, legacy path)', () => {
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

  it('should handle tools/list via POST /mcp and list all 19 tools', async () => {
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
    expect(body.result?.tools?.length).toBe(19);
  });

  it('should refuse tools/call on the legacy server with an explicit MCP_MOVED error (no fake success)', async () => {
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
    expect(body.result?.isError).toBe(true);
    expect(body.result?.content?.[0]?.text).toContain('MCP_MOVED');
  });
});
