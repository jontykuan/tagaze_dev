# 13: MCP Party Invite-Only Formation, Alt Guard & Look Visibility (PT-18, PT-20)

**What to build:** In `src/server/db/d1Store.ts` (`createParty`, `saveParty`, `toParty`), persist `party.pendingInvites` inside `ruleJson` (without SQL migration or touching `pendingApplicantsJson`). In `src/server/mcp/executor.ts`: (1) in `game_form_party`, only leader joins `party.members`; each other `characterId` in `members` is checked for same-owner alt (only when both `ownerA = (await store.getMusePairingByMuseId(leaderChar.userId))?.ownerUserId` and `ownerB = (await store.getMusePairingByMuseId(char.userId))?.ownerUserId` are non-empty and `ownerA === ownerB` -> `SAME_OWNER_ALT_FORBIDDEN`) and cooldown (`canSendPartyInvite`), and pushed to `party.pendingInvites` (NOT `party.members`); (2) in `game_look` for own character, include `pendingPartyInvites` listing recruiting parties with an invite for `target.id`. Update `executor.test.ts` (`setupParty` and `CM40001` dispatch test) to join 2nd member via `applyToPartyHelper` + `store.saveParty` so existing party tests stay green.
**Blocked by:** `06-party-invite-cooldown-domain`
**Target files:** `src/server/mcp/executor.ts`, `src/server/db/d1Store.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `Party.pendingInvites` in `ruleJson`; `game_look` returns `pendingPartyInvites: PartyInvite[]`
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given leader calls `game_form_party` with another player's `characterId`, Then `party.members` has length `1`, `party.pendingInvites` has length `1`, and target's `game_look` includes that invite.
- [ ] Given two Muse characters share a non-empty `ownerUserId`, When one tries to invite the other, Then `failed` records `SAME_OWNER_ALT_FORBIDDEN`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/server/mcp/executor.ts`
- Mutants to kill:
  - Directly pushing non-leader into `party.members` without consent or `undefined === undefined` false alt-match must turn tests red.
