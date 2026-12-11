import { ALL_MCP_TOOL_SCHEMAS, ADVENTURER_TOOL_NAMES, ADMIN_TOOL_NAMES } from './types';
import type { McpToolSchema } from './types';

export type McpCallerRole = 'adventurer' | 'admin_tester';

export function getMcpToolsForRole(role: McpCallerRole = 'adventurer'): McpToolSchema[] {
  const allowedNames = role === 'admin_tester' ? ADMIN_TOOL_NAMES : ADVENTURER_TOOL_NAMES;
  return ALL_MCP_TOOL_SCHEMAS.filter(schema => allowedNames.includes(schema.name));
}

export function isToolAllowedForRole(toolName: string, role: McpCallerRole = 'adventurer'): boolean {
  const allowedNames = role === 'admin_tester' ? ADMIN_TOOL_NAMES : ADVENTURER_TOOL_NAMES;
  return allowedNames.includes(toolName);
}
