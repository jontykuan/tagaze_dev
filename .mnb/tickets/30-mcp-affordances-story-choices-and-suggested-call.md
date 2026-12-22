# 30: MCP Affordances Pagination, Story Choice Context & SuggestedCall Guard (PT-330/331/332/333)

**What to build:** Fix four high-friction AI blindspots in MCP affordances and story progression:
1. `game_get_affordances` commission pagination accepts `commissionOffset`/`commissionsOffset`/`offset` and `commissionLimit`/`commissionsLimit`/`limit` (default changes from 6 to 12, max changes from 40 to 50) plus `commissionRank`/`rank` and `commissionRegion`/`region`, returning `hasMore` and `nextOffset`.
2. `game_advance_story` enriches every choice whose `actionValue` matches a skill in `SEEDED_SKILLS` with `skillInfo: { id, name, description, mpCost, category }` (`mpCost: skill.mpCost ?? skill.costs?.mpCost`).
3. `game_advance_story` includes resolved narrative `nodes` (speaker + text) in `CHOICE_REQUIRED` responses so agents read the secret letter in `act_10030_02` before choosing, and updates `act_10030_02` choice 2 label to `"將密信交給多多羅，調查王國內潛伏的斯提爾間諜。"`.
4. `storyPrerequisiteGuard.ts` (`suggestCommissionAction` inside `validateStoryAdvance`) checks `ctx.activePartyCommissionId` / `ctx.activePartyDestination` (populated by `buildStoryGuardContext` in `executor.ts:40`) before suggesting `game_dispatch_mission`: if the active party targets a different commission, suggest `game_leave_party` instead of a guaranteed `DESTINATION_MISMATCH` dispatch.

**Blocked by:** None (frontier)
**Target files:**
- `src/server/mcp/executor.ts`
- `src/server/mcp/types.ts`
- `src/domain/event/storyPrerequisiteGuard.ts`
- `src/data/storyActs.ts`
- `tests/server/mcpAffordancesAndStory.test.ts` (new)

**Type / Schema boundary:**
- `game_get_affordances` input accepts optional `commissionOffset | commissionsOffset | offset?: number`, `commissionLimit | commissionsLimit | limit?: number`, `commissionRank | rank?: string`, `commissionRegion | region?: string`; output adds `hasMore: boolean` and `nextOffset: number | null`.
- `StoryGuardContext` (`src/domain/event/storyPrerequisiteGuard.ts:4`) adds optional `activePartyCommissionId?: string`, `activePartyDestination?: string`, populated in `buildStoryGuardContext` (`src/server/mcp/executor.ts:40`).
- `CHOICE_REQUIRED` error payload shape: `{ error: 'CHOICE_REQUIRED', message: string, nodes: Array<{ nodeOrder: number; speaker: string; text: string }>, choices: Array<{ label: string; actionValue?: string; skillInfo?: { id: string; name: string; description: string; mpCost?: number; category?: string } }>, suggestedCall: { tool: string; args: Record<string, unknown> } }`.

**Size budget:** Cohesive slice (<= 200 LOC across 4 source files + 1 test file)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given 46 seeded commissions and caller passes `{ commissionsOffset: 12, commissionsLimit: 12 }` (or `{ offset: 12, limit: 12 }`), When `game_get_affordances` executes, Then `commissionsOffset === 12`, `commissionsLimit === 12`, `availableCommissions.length === 12`, `hasMore === true`, `nextOffset === 24`, and IDs do not overlap with offset 0.
- [ ] Given a character at a skill-choice story act (e.g. `act_10000_04` or sidequest skill reward), When `game_advance_story` returns `CHOICE_REQUIRED`, Then each skill choice includes `skillInfo.name` and non-empty `skillInfo.description` resolved from `SEEDED_SKILLS`.
- [ ] Given a character advancing `act_10030_02` without `actionValue`, When `game_advance_story` returns `CHOICE_REQUIRED`, Then `nodes` contains the secret letter text (`為了斯提爾的榮光`) and `choices[1].label === "將密信交給多多羅，調查王國內潛伏的斯提爾間諜。"`.
- [ ] Given a leader in a recruiting party targeting `CM40201` checking an act requiring `CM40101`, When `validateStoryAdvance` runs with `activePartyCommissionId: 'CM40201'`, Then `blockedBy.suggestedCall.tool !== 'game_dispatch_mission'` and instead suggests `game_leave_party`.

## Deterministic Verification
- Unit test path: `tests/server/mcpAffordancesAndStory.test.ts`
- Mutation targets: `src/server/mcp/executor.ts`, `src/domain/event/storyPrerequisiteGuard.ts`
- Mutants to kill:
  - Ignoring `commissionsOffset`/`offset` alias must fail the pagination test.
  - Omitting `nodes` or `skillInfo` from `CHOICE_REQUIRED` must fail the story-choice test.
  - Returning `game_dispatch_mission` when `activePartyCommissionId !== requiredCommId` must fail the `PT-332` guard test.
