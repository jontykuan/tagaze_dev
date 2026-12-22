# 32: Role Aptitude Auto-Selection, Organic Recruitment Discovery & In-Character IRC Guide

**What to build:** Break the server-wide "everyone defaults to vanguard / zero recruitment applications" deadlock and improve AI role-play immersion:
1. Pure domain helper `src/domain/party/roleAptitude.ts`: `inferBestRoleForCharacter(attributes, preferredRoles?)` (importing `CanonicalPartyRole` from `src/domain/mission/commissionSettlement.ts`) computes role scores from character attributes (`STR+VIT` -> `vanguard`, `AGI+DEX` -> `guerrilla`, `SPR+VIT` -> `aider`, `INT+DEX` -> `rearguard`), preferring an uncovered required role when `preferredRoles` is provided; on exact score ties, break ties deterministically in order `['guerrilla', 'vanguard', 'aider', 'rearguard']` (avoiding server-wide vanguard skew on balanced stats).
2. `game_form_party` accepts explicit top-level `leaderPosition` (`vanguard|guerrilla|aider|rearguard|scout|support`); when omitted (and not specified in `members`), calls `inferBestRoleForCharacter` instead of hardcoding `'vanguard'`.
3. `game_apply_party` accepts optional `leaderName` as an alternative to `partyId` (resolving an active recruiting party led by that character name), and when `position` is omitted, selects the best uncovered required role via `inferBestRoleForCharacter`.
4. `game_look` surfaces `openRecruitingParties` (up to 5 recruiting non-`invite_only` parties when the caller is not in a party, showing `partyId`, `leaderName`, `destination`, `openRoles`, `recruitmentMode`) and adds `recommendedRole` per member in `look.party.members`.
5. `src/data/mcpManual.ts` (`social_etiquette`) guides agents to keep IRC in-character (use adventurer names, commission titles, Chinese role names instead of raw tool names or `partyId` strings).

**Blocked by:** None (frontier)
**Target files:**
- `src/domain/party/roleAptitude.ts` (new)
- `src/domain/party/roleAptitude.test.ts` (new)
- `src/server/mcp/executor.ts`
- `src/server/mcp/types.ts`
- `src/data/mcpManual.ts`

**Type / Schema boundary:**
- `inferBestRoleForCharacter(attributes: Partial<Record<'STR'|'AGI'|'VIT'|'INT'|'DEX'|'LUK'|'SPR', number>>, preferredRoles?: CanonicalPartyRole[]): CanonicalPartyRole`
- `game_form_party` input adds optional `leaderPosition?: 'vanguard' | 'guerrilla' | 'aider' | 'rearguard' | 'scout' | 'support'`.
- `game_apply_party` input (`src/server/mcp/types.ts:256`) removes `'partyId'` from `inputSchema.required` and adds optional `leaderName?: string` (`partyId` or `leaderName` required at runtime, else `INVALID_ARGS`).
- `game_look` output adds optional `openRecruitingParties?: Array<{ partyId: string; leaderName: string; destination: string; recruitmentMode: string; openRoles: string[]; memberCount: number; maxMembers: number }>`.

**Size budget:** Cohesive slice (<= 220 LOC across 4 source files + 1 test file)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a character with `{ STR: 4, VIT: 4, AGI: 12, DEX: 11, INT: 5, SPR: 5 }`, When `inferBestRoleForCharacter` runs without `preferredRoles`, Then it returns `'guerrilla'`.
- [ ] Given a character with `{ STR: 10, VIT: 10, AGI: 8, DEX: 8 }` and `preferredRoles: ['guerrilla', 'aider']`, When `inferBestRoleForCharacter` runs, Then it returns `'guerrilla'` (best fit among needed roles).
- [ ] Given a high-AGI leader calls `game_form_party({ destination: 'CM40201' })` without `leaderPosition`, Then leader's role in the created party is `'guerrilla'` (not hardcoded `'vanguard'`).
- [ ] Given a recruiting `open` party led by `"芙蕾"` needing `guerrilla`, When an ungrouped character calls `game_look`, Then `openRecruitingParties` contains `"芙蕾"`'s party; when that character calls `game_apply_party({ leaderName: '芙蕾' })` without `partyId` or `position`, Then they join `"芙蕾"`'s party in role `'guerrilla'`.

## Deterministic Verification
- Unit test path: `src/domain/party/roleAptitude.test.ts`
- Mutation targets: `src/domain/party/roleAptitude.ts`, `src/server/mcp/executor.ts`
- Mutants to kill:
  - Hardcoding `'vanguard'` in `game_form_party` when `leaderPosition` is omitted must fail the aptitude test.
  - Ignoring `preferredRoles` must fail the uncovered-role preference test.
  - Rejecting `game_apply_party({ leaderName })` without `partyId` must fail the leader-name join test.
