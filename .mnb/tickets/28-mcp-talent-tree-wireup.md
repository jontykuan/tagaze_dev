# 28: MCP Talent Tree Wireup & Snapshot Talent Visibility [DONE]

**Status:** Implemented (`unlock_talent` in `game_act`, `talents` + `maxSkillSlots` in `game_look` and `buildSnapshot`, `equip_skill` dynamic slot cap).

**What to build:** Expose the racial talent tree (`TL*` prototypes) and talent capacity (`VIT` + `SPR` per `GLOSSARY.md` 2.1 & 3.5) via MCP:
1. `game_talents` (or `game_act({ action: 'unlock_talent', talentId })` + `game_look` `talents` summary):
   - Computes available talent capacity from `VIT`/`SPR` and lists unlockable racial/universal talents from canonical master data (`SEEDED_TALENTS`).
   - Unlocks a talent when capacity & prerequisites are met, persisting `unlockedTalents` in D1 and expanding active skill slot cap beyond base 4 when passive slot-bonus talents are unlocked.
2. Expose `talents` in `buildSnapshot(target)` (`game_look` snapshot view) and remove `[尚未實裝]` from `snapshot_rules` & `skill_slots` in `src/data/mcpManual.ts`.

**Blocked by:** None (design alignment on talent point cost formula with K before coding)
**Target files:** `src/data/mcpManual.ts`, `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** `unlock_talent` action; `character.talents`, `character.maxSkillSlots` in `game_look`
**Size budget:** <= 50 LOC in `src/server/mcp/executor.ts`

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a character with sufficient talent capacity, When calling `unlock_talent`, Then talent persists to D1 and appears in `game_look` (both full view and snapshot view).
- [ ] Given a character unlocks a skill-slot expansion talent, When calling `equip_skill` for slot 5, Then slot 5 is accepted.
- [ ] Given insufficient talent capacity or already unlocked talent, Then explicit error (`TALENT_CAPACITY_EXCEEDED` / `TALENT_ALREADY_UNLOCKED`) is returned.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
