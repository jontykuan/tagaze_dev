import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { agentAuthRoutes, AgentKeyManager } from './agentAuth';

describe('Slice 05: Server Agent Auth Route Specification', () => {
  const buildServer = async () => {
    const server = Fastify();
    await server.register(agentAuthRoutes);
    return server;
  };

  beforeEach(() => {
    AgentKeyManager.reset();
  });

  it('should reject requests with missing or invalid apiKey', async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: 'POST',
      url: '/api/auth/agent-login',
      payload: { apiKey: 'INVALID_KEY' }
    });

    expect(res.statusCode).toBe(401);
    const body = JSON.parse(res.payload);
    expect(body.error).toContain('無效的 Agent 開發者金鑰');
  });

  it('should authenticate valid AGENT_KEY, return token, and tag account as isAgent', async () => {
    const server = await buildServer();
    const res = await server.inject({
      method: 'POST',
      url: '/api/auth/agent-login',
      payload: { apiKey: 'AGENT_TAGAZE_DEMO_2026', modelName: 'Hermes-3-70B' }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.success).toBe(true);
    expect(body.token).toBeDefined();
    expect(body.user.isAgent).toBe(true);
    expect(body.user.modelName).toBe('Hermes-3-70B');
  });

  it('should support dynamic registration and revocation of agent keys', async () => {
    const server = await buildServer();
    const dynamicKey = 'AGENT_DYNAMIC_CUSTOM_KEY_99';

    // 1. Initially invalid
    const res1 = await server.inject({
      method: 'POST',
      url: '/api/auth/agent-login',
      payload: { apiKey: dynamicKey }
    });
    expect(res1.statusCode).toBe(401);

    // 2. Register key -> now valid
    AgentKeyManager.registerKey(dynamicKey);
    const res2 = await server.inject({
      method: 'POST',
      url: '/api/auth/agent-login',
      payload: { apiKey: dynamicKey }
    });
    expect(res2.statusCode).toBe(200);

    // 3. Revoke key -> rejected
    AgentKeyManager.revokeKey(dynamicKey);
    const res3 = await server.inject({
      method: 'POST',
      url: '/api/auth/agent-login',
      payload: { apiKey: dynamicKey }
    });
    expect(res3.statusCode).toBe(401);
  });
});
