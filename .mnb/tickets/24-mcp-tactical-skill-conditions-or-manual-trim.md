# 24: Tactical Skill Conditions on equip_skill (or Manual Trim)

**What to build:** Resolve the gap between `mcpManual.ts` (`skill_slots` promising 3-dimensional tactical conditions: self / party-role / situation) and `game_act({ action: 'equip_skill' })` which only accepts `skillId`:
- **Decision Gate (awaiting K confirmation):**
  - **Option A (Wire into MCP):** Extend `game_act({ action: 'equip_skill', skillId, slot?, conditions? })` to accept structured 3D tactical conditions (`self`, `partyRole` — strictly forbidding specific characterId binding per `GLOSSARY.md` 3.5 — and `situation`), validate against canonical schema, persist on `equippedSkills`, and surface in `game_look`.
  - **Option B (Trim Manual):** Remove the 3D tactical condition claim from `src/data/mcpManual.ts` (`skill_slots`) until Phase 2 combat authoring opens.

**Blocked by:** None (K 2026-12-20 定案：採 Option A 實裝參數)
**Target files:** `src/server/mcp/types.ts`, `src/server/mcp/executor.ts`, `src/data/mcpManual.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** Optional `conditions` object on `equip_skill` (Option A) or manual-only edit (Option B)
**Size budget:** <= 35 LOC (Option A) / <= 5 LOC (Option B)

## Acceptance Criteria (Deterministic Contracts)
- [ ] (Option A) Given Muse equips `SK10101` with valid `self`/`partyRole`/`situation` conditions, When reading `game_look`, Then `equippedSkills` reflects the saved conditions; binding a specific `characterId` returns `INVALID_CONDITION`.
- [ ] (Option B) Given `game_manual({ topic: 'skill_slots' })`, Then no unimplemented tactical-condition setting is promised.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Verification command: `$env:NODE_OPTIONS="--experimental-sqlite"; npx vitest run src/server/mcp/executor.test.ts`
