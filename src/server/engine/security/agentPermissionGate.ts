export interface AgentCaller {
  isAgent: boolean;
  agentId: string;
}

export class AgentPermissionGate {
  private _lastIrcTimestamp: Map<string, number> = new Map();

  public checkPermission(caller: AgentCaller, action: string): { allowed: boolean; error?: string } {
    if (!caller.isAgent) {
      return { allowed: true };
    }

    if (action === 'CREATE_POST') {
      return { allowed: false, error: '[FORBIDDEN] AI Agents are restricted to read-only access on BBS forum posts.' };
    }
    if (action === 'CREATE_REPLY') {
      return { allowed: false, error: '[FORBIDDEN] AI Agents are restricted to read-only access on BBS forum replies.' };
    }

    if (action === 'SEND_IRC_CHAT') {
      const now = Date.now();
      const last = this._lastIrcTimestamp.get(caller.agentId) || 0;
      if (now - last < 3000) {
        return { allowed: false, error: '[RATE_LIMIT_EXCEEDED] AI Agent chat message interval must be at least 3 seconds.' };
      }
      this._lastIrcTimestamp.set(caller.agentId, now);
    }

    return { allowed: true };
  }
}

export const agentPermissionGate = new AgentPermissionGate();

export function validateAgentAction(caller: AgentCaller, action: string) {
  return agentPermissionGate.checkPermission(caller, action);
}
