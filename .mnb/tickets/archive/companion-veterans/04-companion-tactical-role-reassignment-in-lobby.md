# 04: Companion Tactical Role Reassignment in Lobby

**What to build:** In `src/domain/party/partyWizard.ts` (or `companionRoleManager.ts`), implement `reassignCompanionPosition` allowing the party leader to change a companion's assigned role (vanguard / guerrilla / aider / rearguard) for the upcoming expedition without modifying their underlying character stats or gear.
**Blocked by:** 03-companion-instant-accept-lobby-bridge
**Target files:** `src/domain/party/partyWizard.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a companion in a party slot, when the leader changes their role from `vanguard` to `guerrilla`, then the party slot `position` updates accordingly.
- [ ] Given a companion whose role was reassigned, when their underlying character entity is checked, then their base attributes, skills, and equipment remain unmodified.

## Deterministic Verification
- Unit test path: `src/domain/party/companionRoleManager.test.ts`
- Mutation target: `src/domain/party/partyWizard.ts`
