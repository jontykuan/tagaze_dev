# 03: Unified Mission Engine Combat Prototype Injection

**What to build:** In `src/domain/mission/unifiedMissionEngine.ts`, replace inline hardcoded NPC attributes with clean queries to `findCombatNpcPrototype()`.
**Blocked by:** `01`
**Target files:** `src/domain/mission/unifiedMissionEngine.ts`
**Size budget:** <= 25 LOC

## Acceptance Criteria
- [ ] Given a commission with required NPC (e.g. `CM40001` with Hiruru), When `executeCommission` starts, Then Hiruru is constructed from `findCombatNpcPrototype('5001')` with exact fixed stats and skills.
- [ ] Given any NPC member executing mission ticks, When taking damage or consuming MP, Then mutations remain purely in the isolated Session runtime, leaving the master prototype untouched.

## Deterministic Verification
- Unit test path: `src/domain/mission/narrativeNpcExecution.test.ts`
