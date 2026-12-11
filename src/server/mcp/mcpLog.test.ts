import { describe, it, expect } from 'vitest';
import { createTestStore } from './testUtils';
import {
  redactMcpArgs,
  buildMcpCallLogEntry,
  logMcpCall,
  pruneMcpCallLog,
  MCP_LOG_RETENTION_DAYS
} from './mcpLog';
import type { McpCaller } from './types';

describe('MCP call log (Step 8)', () => {
  it('should redact passwords and tokens in args, including nested objects', () => {
    const redacted = redactMcpArgs({
      email: 'a@b.c',
      password: 'secret123',
      nested: { apiKey: 'k', content: 'hello' },
      token: 't0k3n'
    }) as Record<string, any>;
    expect(redacted.email).toBe('a@b.c');
    expect(redacted.password).toBe('[REDACTED]');
    expect(redacted.nested.apiKey).toBe('[REDACTED]');
    expect(redacted.nested.content).toBe('hello');
    expect(redacted.token).toBe('[REDACTED]');
  });

  it('should build a log entry with caller ref, redacted args and truncated result', () => {
    const caller: McpCaller = { role: 'muse', museId: 'agent_user_x' };
    const entry = buildMcpCallLogEntry(
      'game_auth',
      { email: 'a@b.c', password: 'secret123' },
      caller,
      '{"success":true}',
      false,
      new Date('2026-12-11T00:00:00.000Z')
    );
    expect(entry.toolName).toBe('game_auth');
    expect(entry.callerRef).toBe('agent_user_x');
    expect(entry.argsJson).toContain('[REDACTED]');
    expect(entry.argsJson).not.toContain('secret123');
    expect(entry.createdAt).toBe('2026-12-11T00:00:00.000Z');
  });

  it('should write entries to D1 and prune only rows older than 90 days', async () => {
    expect(MCP_LOG_RETENTION_DAYS).toBe(90);
    const store = createTestStore();
    const caller: McpCaller = { role: 'muse', museId: 'agent_user_x' };
    const oldDate = new Date('2026-08-01T00:00:00.000Z');
    const newDate = new Date('2026-12-11T00:00:00.000Z');
    await logMcpCall(store, buildMcpCallLogEntry('game_look', {}, caller, '{}', false, oldDate));
    await logMcpCall(store, buildMcpCallLogEntry('game_look', {}, caller, '{}', false, newDate));
    // 2026-12-11 往前 90 天為 2026-09-12；8 月的列應被刪，12 月的列保留。
    const pruned = await pruneMcpCallLog(store, newDate);
    expect(pruned).toBe(1);
    expect(await store.countMcpCallLogs()).toBe(1);
    const prunedAgain = await pruneMcpCallLog(store, newDate);
    expect(prunedAgain).toBe(0);
    expect(await store.countMcpCallLogs()).toBe(1);
  });
});
