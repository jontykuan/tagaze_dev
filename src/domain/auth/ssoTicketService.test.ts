import { describe, it, expect, beforeEach } from 'vitest';
import {
  issueSsoTicket,
  consumeSsoTicket,
  clearExpiredSsoTickets,
  resetSsoTicketStore
} from './ssoTicketService';

describe('ssoTicketService', () => {
  beforeEach(() => {
    resetSsoTicketStore();
  });

  it('generates a ticket prefixed with sso_ and consumes it successfully', () => {
    const now = 1000000;
    const ticket = issueSsoTicket('user_123', 'char_456', 300000, now);
    expect(ticket.startsWith('sso_')).toBe(true);

    const result = consumeSsoTicket(ticket, now + 1000);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.userId).toBe('user_123');
      expect(result.characterId).toBe('char_456');
    }
  });

  it('rejects a ticket on second consumption (single-use invariant)', () => {
    const now = 1000000;
    const ticket = issueSsoTicket('user_123', 'char_456', 300000, now);

    const first = consumeSsoTicket(ticket, now + 1000);
    expect(first.valid).toBe(true);

    const second = consumeSsoTicket(ticket, now + 2000);
    expect(second.valid).toBe(false);
    if (!second.valid) {
      expect(second.reason).toBe('NOT_FOUND');
    }
  });

  it('rejects expired tickets', () => {
    const now = 1000000;
    const ttl = 300000; // 5 mins
    const ticket = issueSsoTicket('user_123', 'char_456', ttl, now);

    const result = consumeSsoTicket(ticket, now + ttl + 1);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toBe('EXPIRED');
    }
  });

  it('prunes expired tickets during cleanup', () => {
    const now = 1000000;
    const t1 = issueSsoTicket('u1', 'c1', 1000, now);
    const t2 = issueSsoTicket('u2', 'c2', 5000, now);

    clearExpiredSsoTickets(now + 2000);

    expect(consumeSsoTicket(t1, now + 2000).valid).toBe(false);
    expect(consumeSsoTicket(t2, now + 2000).valid).toBe(true);
  });
});
