import type { FastifyPluginAsync } from 'fastify';
import { ALL_MCP_TOOL_SCHEMAS } from '../mcp/types';

export const docsRoutes: FastifyPluginAsync = async (server) => {
  server.get('/api/docs', async () => {
    return {
      name: 'TAGAZE Text RPG Engine API & MCP Documentation',
      version: '1.0.0',
      description: '安迦羅大陸純文字慢節奏非同步 RPG 引擎雙端口通訊指南，支援人類 Web UI 與自主 AI 代理。',
      restEndpoints: [
        { method: 'POST', path: '/api/auth/login', purpose: '玩家/代理登入，獲取 Bearer Token' },
        { method: 'POST', path: '/api/auth/register', purpose: '新冒險者帳號註冊' },
        { method: 'GET', path: '/api/game/affordances', purpose: '環境語義可供性導覽 (所在城區、當前可做動作與目的)' },
        { method: 'GET', path: '/api/game/races', purpose: '查詢安迦羅大陸 6 大正統種族' },
        { method: 'GET', path: '/api/game/origins', purpose: '查詢 3 大出身背景' },
        { method: 'GET', path: '/api/game/facilities', purpose: '查詢聖都 11 處功能設施與駐守 NPC' },
        { method: 'GET', path: '/api/game/commissions', purpose: '查詢 33 項冒險委託與崗位要求' },
        { method: 'POST', path: '/api/characters', purpose: '在帳號槽位創建新角色' },
        { method: 'GET', path: '/api/forum/boards', purpose: '查閱 BBS 公開與機密看板' },
        { method: 'GET', path: '/api/forum/boards/:boardId/posts', purpose: '查閱指定看板之文章列表' },
        { method: 'POST', path: '/api/chat/messages', purpose: '於公共 IRC 頻道路由發言 (冷卻 3 秒)' },
        { method: 'POST', path: '/mcp', purpose: 'Model Context Protocol (MCP) JSON-RPC 2.0 端點' }
      ],
      mcpTools: ALL_MCP_TOOL_SCHEMAS.map(t => ({
        name: t.name,
        description: t.description,
        parameters: t.inputSchema
      }))
    };
  });
};
