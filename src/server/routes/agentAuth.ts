import type { FastifyPluginAsync } from 'fastify';

export class AgentKeyManager {
  private static revokedKeys: Set<string> = new Set();
  private static dynamicKeys: Set<string> = new Set();

  public static getValidKeys(): Set<string> {
    const envKeys = process.env.VALID_AGENT_KEYS
      ? process.env.VALID_AGENT_KEYS.split(',').map(k => k.trim()).filter(Boolean)
      : (process.env.NODE_ENV === 'test' ? ['AGENT_TAGAZE_DEMO_2026', 'AGENT_HERMES_BETA', 'AGENT_OPENCLAW_01'] : []);
    const keys = new Set([...envKeys, ...this.dynamicKeys]);
    for (const revoked of this.revokedKeys) {
      keys.delete(revoked);
    }
    return keys;
  }

  public static registerKey(key: string): void {
    this.revokedKeys.delete(key);
    this.dynamicKeys.add(key);
  }

  public static revokeKey(key: string): void {
    this.dynamicKeys.delete(key);
    this.revokedKeys.add(key);
  }

  public static reset(): void {
    this.revokedKeys.clear();
    this.dynamicKeys.clear();
  }
}

export const agentAuthRoutes: FastifyPluginAsync = async (server) => {
  server.post<{
    Body: {
      apiKey: string;
      modelName?: string;
    };
  }>('/api/auth/agent-login', async (request, reply) => {
    const { apiKey, modelName } = request.body || {};

    if (!apiKey || !AgentKeyManager.getValidKeys().has(apiKey)) {
      reply.status(401);
      return { error: '無效的 Agent 開發者金鑰 (AGENT_KEY)' };
    }

    const agentUserId = `agent_user_${apiKey.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    const token = `agent_jwt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    return {
      success: true,
      token,
      user: {
        id: agentUserId,
        isAgent: true,
        modelName: modelName || 'Autonomous-Agent',
        characterIds: []
      }
    };
  });
};
