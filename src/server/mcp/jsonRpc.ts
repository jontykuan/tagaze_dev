import { getMcpToolsForRole } from './toolRegistry';
import { executeMcpTool } from './executor';
import type { McpExecutorDeps } from './executor';
import type { McpCaller } from './types';
import { formatJsonRpcSuccess, formatJsonRpcError } from './types';

/**
 * [STEP8] MCP JSON-RPC 2.0 分派（傳輸層沿用現況：POST JSON-RPC，
 * 無真實 SSE；GET /mcp 只回資訊）。
 *
 * 純函式（不碰 Request／env）：Worker 的 routeMcp 與測試共用。
 * tools/call 執行後由呼叫端（worker routeMcp）寫 MCP 呼叫紀錄。
 */
export interface McpJsonRpcRequest {
  jsonrpc?: string;
  id?: string | number;
  method?: string;
  params?: any;
}

export async function handleMcpJsonRpc(
  body: McpJsonRpcRequest | null | undefined,
  caller: McpCaller,
  deps: McpExecutorDeps
): Promise<{ status: number; body: unknown }> {
  const { jsonrpc, id, method, params } = body || {};

  if (jsonrpc !== '2.0' || id === undefined || id === null || id === '' || !method) {
    return { status: 400, body: formatJsonRpcError((id as string | number) || 0, -32600, 'Invalid Request') };
  }

  switch (method) {
    case 'initialize':
      return {
        status: 200,
        body: formatJsonRpcSuccess(id, {
          protocolVersion: '2024-11-05',
          serverInfo: { name: 'TAGAZE Agentic Engine', version: '1.0.0' },
          capabilities: { tools: { listChanged: false } }
        })
      };

    case 'tools/list':
      return { status: 200, body: formatJsonRpcSuccess(id, { tools: getMcpToolsForRole(caller.role) }) };

    case 'tools/call': {
      const { name, arguments: args } = params || {};
      if (!name) {
        return { status: 200, body: formatJsonRpcError(id, -32602, 'Missing tool name in params') };
      }
      const result = await executeMcpTool(name, args || {}, caller, deps);
      return { status: 200, body: formatJsonRpcSuccess(id, result) };
    }

    default:
      return { status: 200, body: formatJsonRpcError(id, -32601, `Method not found: ${method}`) };
  }
}

/** GET /mcp 資訊回應（與舊 Fastify 版同形，transport 修正為實況：無 SSE）。 */
export function mcpInfoResponse(): Record<string, string> {
  return {
    status: 'ok',
    protocol: 'Model Context Protocol (MCP)',
    endpoint: '/mcp',
    transport: 'POST JSON-RPC 2.0'
  };
}
