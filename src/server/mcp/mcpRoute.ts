import type { FastifyPluginAsync } from 'fastify';
import { getMcpToolsForRole } from './toolRegistry';
import type { McpCallerRole } from './toolRegistry';
import { executeMcpTool } from './executor';
import { formatJsonRpcSuccess, formatJsonRpcError } from './types';

export const mcpRoutes: FastifyPluginAsync = async (server) => {
  server.post<{
    Body: {
      jsonrpc: string;
      id: string | number;
      method: string;
      params?: any;
    };
  }>('/mcp', async (request, reply) => {
    const { jsonrpc, id, method, params } = request.body || {};
    const authHeader = request.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();
    const role: McpCallerRole = (token === (process.env.TAGAZE_ADMIN_TOKEN || 'tagaze_admin_secret_token_2026') || token === 'admin_tester')
      ? 'admin_tester'
      : 'adventurer';

    if (jsonrpc !== '2.0' || !id || !method) {
      return reply.status(400).send(formatJsonRpcError(id || 0, -32600, 'Invalid Request'));
    }

    switch (method) {
      case 'initialize':
        return formatJsonRpcSuccess(id, {
          protocolVersion: '2024-11-05',
          serverInfo: { name: 'TAGAZE Agentic Engine', version: '1.0.0' },
          capabilities: { tools: { listChanged: false } }
        });

      case 'tools/list':
        return formatJsonRpcSuccess(id, {
          tools: getMcpToolsForRole(role)
        });

      case 'tools/call': {
        const { name, arguments: args } = params || {};
        if (!name) {
          return formatJsonRpcError(id, -32602, 'Missing tool name in params');
        }
        const result = await executeMcpTool(name, args || {}, role);
        return formatJsonRpcSuccess(id, result);
      }

      default:
        return formatJsonRpcError(id, -32601, `Method not found: ${method}`);
    }
  });

  // GET /mcp for basic health & info
  server.get('/mcp', async () => ({
    status: 'ok',
    protocol: 'Model Context Protocol (MCP)',
    endpoint: '/mcp',
    transport: 'POST JSON-RPC 2.0 / SSE'
  }));
};
