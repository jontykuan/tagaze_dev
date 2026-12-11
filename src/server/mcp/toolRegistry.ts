import { ALL_MCP_TOOL_SCHEMAS, OWNER_FORBIDDEN_WRITE_TOOLS } from './types';
import type { McpToolSchema, McpCallerRole } from './types';

export type { McpCallerRole };

/**
 * [STEP8] 工具清單：muse 與 owner 皆看到全部 16 個工具（tools/list
 * 不藏工具）；權限在執行層強制——主人權杖的寫入由 executor 以
 * OWNER_FORBIDDEN_WRITE_TOOLS 拒絕（伺服器端防線）。
 * anonymous（未帶有效權杖）看不到執行權，tools/call 除 game_auth
 * 外一律拒絕；清單本身仍可列出（供客戶端探索）。
 */
export function getMcpToolsForRole(_role: McpCallerRole = 'anonymous'): McpToolSchema[] {
  return [...ALL_MCP_TOOL_SCHEMAS];
}

export function isToolAllowedForRole(toolName: string, role: McpCallerRole = 'anonymous'): boolean {
  if (!ALL_MCP_TOOL_SCHEMAS.some((t) => t.name === toolName)) return false;
  if (role === 'anonymous') return toolName === 'game_auth';
  if (role === 'owner') return !OWNER_FORBIDDEN_WRITE_TOOLS.includes(toolName);
  return true;
}
