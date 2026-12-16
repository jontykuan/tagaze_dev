import type { PartyInvite } from '../mission/types';

export function canSendPartyInvite(
  existingInvites: PartyInvite[],
  inviterId: string,
  inviteeId: string,
  nowMs: number,
  cooldownMs = 60000
): { allowed: boolean; code?: 'INVITE_COOLDOWN'; retryAfterMs?: number } {
  for (const inv of existingInvites) {
    if (inv.inviterId !== inviterId || inv.inviteeId !== inviteeId) continue;
    const elapsed = nowMs - Date.parse(inv.createdAt);
    if (elapsed < cooldownMs) {
      return { allowed: false, code: 'INVITE_COOLDOWN', retryAfterMs: cooldownMs - elapsed };
    }
  }
  return { allowed: true };
}
