import { describe, it, expect } from 'vitest';
import { handleMcpJsonRpc, mcpInfoResponse } from './jsonRpc';
import { createTestStore, makeTestDeps, TEST_AUTH_SALT } from './testUtils';
import { hashPassword } from '../utils/cryptoAuth';
import { claimMuseToken } from './identity';
import type { McpCaller } from './types';

const KEY_1 = 'MUSE_TEST_KEY_ALPHA';

describe('MCP JSON-RPC dispatch (Step 8)', () => {
  it('should handle MCP initialize handshake', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const { status, body } = await handleMcpJsonRpc(
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } },
      { role: 'anonymous' },
      deps
    );
    expect(status).toBe(200);
    const parsed = body as any;
    expect(parsed.jsonrpc).toBe('2.0');
    expect(parsed.result?.serverInfo?.name).toContain('TAGAZE');
    expect(parsed.result?.capabilities?.tools).toBeDefined();
  });

  it('should list 19 tools via tools/list', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, KEY_1, [KEY_1]);
    const caller: McpCaller = { role: 'muse', museId };
    const { status, body } = await handleMcpJsonRpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, caller, deps);
    expect(status).toBe(200);
    const parsed = body as any;
    expect(parsed.result?.tools?.length).toBe(19);
  });

  it('should execute tools/call for game_get_affordances with a Muse caller', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, KEY_1, [KEY_1]);
    const caller: McpCaller = { role: 'muse', museId };
    const { status, body } = await handleMcpJsonRpc(
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'game_get_affordances', arguments: {} } },
      caller,
      deps
    );
    expect(status).toBe(200);
    const parsed = body as any;
    expect(parsed.result?.content?.[0]?.text).toContain('安迦羅');
  });

  it('should return a JSON-RPC error for unknown methods', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const { body } = await handleMcpJsonRpc(
      { jsonrpc: '2.0', id: 4, method: 'resources/list' },
      { role: 'anonymous' },
      deps
    );
    const parsed = body as any;
    expect(parsed.error?.code).toBe(-32601);
  });

  it('should return a JSON-RPC error for invalid requests', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const { status, body } = await handleMcpJsonRpc({ method: 'tools/list' } as any, { role: 'anonymous' }, deps);
    expect(status).toBe(400);
    expect((body as any).error?.code).toBe(-32600);
  });

  it('should return a JSON-RPC error when tools/call has no tool name', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const { body } = await handleMcpJsonRpc(
      { jsonrpc: '2.0', id: 6, method: 'tools/call', params: {} },
      { role: 'muse', museId: 'agent_user_x' },
      deps
    );
    expect((body as any).error?.code).toBe(-32602);
  });

  it('should describe the transport honestly (POST JSON-RPC, no SSE)', () => {
    expect(mcpInfoResponse().transport).toBe('POST JSON-RPC 2.0');
  });
});
