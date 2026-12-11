import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { logAuditEvent, getAuditLogPath } from './utils/auditLogger';

describe('Audit Logger Gauntlet', () => {
  const logPath = getAuditLogPath();

  beforeEach(() => {
    if (fs.existsSync(logPath)) {
      fs.unlinkSync(logPath);
    }
  });

  it('appends structured line to audit.log', () => {
    logAuditEvent('AUTH', 'user_tester_1', 'LOGIN_SUCCESS');
    logAuditEvent('ECONOMY', 'char_hero', 'COMMISSION_SETTLE', { rewardSilver: 1000 });

    expect(fs.existsSync(logPath)).toBe(true);
    const content = fs.readFileSync(logPath, 'utf8');
    const lines = content.trim().split('\n');

    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('[AUTH]');
    expect(lines[0]).toContain('[user_tester_1]');
    expect(lines[0]).toContain('LOGIN_SUCCESS');

    expect(lines[1]).toContain('[ECONOMY]');
    expect(lines[1]).toContain('[char_hero]');
    expect(lines[1]).toContain('rewardSilver: 1000');
  });
});
