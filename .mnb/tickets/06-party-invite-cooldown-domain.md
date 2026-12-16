# 06: Party Invite Types & Cooldown Guard (PT-18)

**What to build:** Add `PartyInvite` (`{ partyId: string; inviterId: string; inviteeId: string; position?: PartyRole; createdAt: string }`) and optional `pendingInvites?: PartyInvite[]` to `Party` in `src/domain/mission/types.ts`. Export pure `canSendPartyInvite(existingInvites: PartyInvite[], inviterId: string, inviteeId: string, nowMs: number, cooldownMs?: number): { allowed: boolean; code?: 'INVITE_COOLDOWN'; retryAfterMs?: number }` (default `cooldownMs = 60000`). If any invite matching `inviterId` and `inviteeId` has `nowMs - Date.parse(inv.createdAt) < cooldownMs`, return `{ allowed: false, code: 'INVITE_COOLDOWN', retryAfterMs: cooldownMs - (nowMs - Date.parse(inv.createdAt)) }`.
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/types.ts`, `src/domain/party/partyInviteGuard.ts`, `src/domain/party/partyInviteGuard.test.ts`
**Type / Schema boundary:** `PartyInvite` on `Party`; `canSendPartyInvite` return shape above
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `existingInvites` contains `{ partyId: "p1", inviterId: "c1", inviteeId: "c2", createdAt: new Date(1000).toISOString() }`, When `canSendPartyInvite(..., "c1", "c2", 30000, 60000)` runs, Then `allowed` is `false`, `code` is `'INVITE_COOLDOWN'`, and `retryAfterMs` is `31000`.
- [ ] Given `nowMs = 61001`, When `canSendPartyInvite` runs, Then `allowed` is `true`.

## Deterministic Verification
- Unit test path: `src/domain/party/partyInviteGuard.test.ts`
- Mutation target: `src/domain/party/partyInviteGuard.ts`
- Mutants to kill:
  - Flipping `<` to `<=` on elapsed cooldown check must turn tests red.
