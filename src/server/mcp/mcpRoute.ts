import type { FastifyPluginAsync } from 'fastify';
import { getMcpToolsForRole } from './toolRegistry';
import { formatJsonRpcSuccess, formatJsonRpcError } from './types';
import { mcpInfoResponse } from './jsonRpc';

/**
 * [STEP8] Fastify 舊版 /mcp（過渡期保留，第 10 步隨 Fastify 伺服器
 * 一併移除）。
 *
 * - initialize／tools/list 與 Worker 共用同一份工具清單。
 * - tools/call 不再執行：舊伺服器沒有 D1／DO，任何工具都接不到
 *   真實操作；直接回明確錯誤，絕不回假成功（第 8 步禁令）。
 *   真正的執行在 Worker（src/worker.ts routeMcp -> jsonRpc.ts）。
 */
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
          tools: getMcpToolsForRole('anonymous')
        });

      case 'tools/call': {
        const { name } = params || {};
        if (!name) {
          return formatJsonRpcError(id, -32602, 'Missing tool name in params');
        }
        return formatJsonRpcSuccess(id, {
          content: [{
            type: 'text',
            text: JSON.stringify({
              error: 'MCP_MOVED',
              message: '[MCP_MOVED] MCP tool execution runs on the Cloudflare Worker (POST /mcp); the legacy Fastify server no longer executes tools.'
            })
          }],
          isError: true
        });
      }

      default:
        return formatJsonRpcError(id, -32601, `Method not found: ${method}`);
    }
  });

  // GET /mcp for basic health & info
  server.get('/mcp', async () => mcpInfoResponse());
};
