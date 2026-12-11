// [STEP9] WebCrypto 隨機值（取代 node:crypto randomBytes；本檔是
// Worker 執行期路徑——worker.ts 經 sso-ticket／sso-consume 呼叫——
// 關掉 nodejs_compat 後不能再 import node:crypto。改動僅此一行，
// 除此之外 src/domain/ 未動。
function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export interface SsoTicketData {
  userId: string;
  characterId: string;
  expiresAt: number;
}

export type SsoConsumeResult =
  | { valid: true; userId: string; characterId: string }
  | { valid: false; reason: 'NOT_FOUND' | 'EXPIRED' };

const ticketStore = new Map<string, SsoTicketData>();

export function issueSsoTicket(
  userId: string,
  characterId: string,
  ttlMs = 5 * 60 * 1000,
  now = Date.now()
): string {
  const token = randomHex(16);
  const ticket = `sso_${token}`;
  ticketStore.set(ticket, {
    userId,
    characterId,
    expiresAt: now + ttlMs
  });
  return ticket;
}

export function consumeSsoTicket(ticket: string, now = Date.now()): SsoConsumeResult {
  const data = ticketStore.get(ticket);
  if (!data) {
    return { valid: false, reason: 'NOT_FOUND' };
  }
  ticketStore.delete(ticket);
  if (now > data.expiresAt) {
    return { valid: false, reason: 'EXPIRED' };
  }
  return {
    valid: true,
    userId: data.userId,
    characterId: data.characterId
  };
}

export function clearExpiredSsoTickets(now = Date.now()): void {
  for (const [ticket, data] of ticketStore.entries()) {
    if (now > data.expiresAt) {
      ticketStore.delete(ticket);
    }
  }
}

export function resetSsoTicketStore(): void {
  ticketStore.clear();
}
