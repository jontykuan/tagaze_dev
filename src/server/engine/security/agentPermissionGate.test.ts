import { describe, it, expect, beforeEach } from 'vitest';
import { validateAgentAction, AgentPermissionGate } from './agentPermissionGate';

describe('Slice 04: Server Agent Permission Gate Specification', () => {
  let gate: AgentPermissionGate;

  beforeEach(() => {
    gate = new AgentPermissionGate();
  });

  it('should reject Agent attempting to create forum post with forbidden error', () => {
    const result = gate.checkPermission({ isAgent: true, agentId: 'agent_01' }, 'CREATE_POST');
    expect(result.allowed).toBe(false);
    expect(result.error).toContain('FORBIDDEN');
  });

  it('should reject Agent attempting to reply on forum with forbidden error', () => {
    const result = gate.checkPermission({ isAgent: true, agentId: 'agent_01' }, 'CREATE_REPLY');
    expect(result.allowed).toBe(false);
    expect(result.error).toContain('FORBIDDEN');
  });

  it('should allow Agent to send IRC message but rate-limit if within 3 seconds', () => {
    const first = gate.checkPermission({ isAgent: true, agentId: 'agent_01' }, 'SEND_IRC_CHAT');
    expect(first.allowed).toBe(true);

    // Second message immediately within 3s window
    const second = gate.checkPermission({ isAgent: true, agentId: 'agent_01' }, 'SEND_IRC_CHAT');
    expect(second.allowed).toBe(false);
    expect(second.error).toContain('RATE_LIMIT_EXCEEDED');
  });

  it('should allow human players unrestricted forum posting', () => {
    const humanResult = gate.checkPermission({ isAgent: false, agentId: 'user_human' }, 'CREATE_POST');
    expect(humanResult.allowed).toBe(true);
  });
});
