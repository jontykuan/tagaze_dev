# 06: AI Guidance Party Commissions & Facility Details

**What to build:** In `contextExtractor.ts`, dynamically provide `boardCommissions` (available commissions list) when in party screen, and `facilityDetails` (available services & NPCs) when in action screen.
**Blocked by:** 05-ai-guidance-active-objective
**Target files:** `src/mobile/webmcp/contextExtractor.ts`, `src/mobile/webmcp/contextExtractor.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given user is on `'party'` tab, When extracting context, Then `boardCommissions` lists available commissions with IDs, titles, and danger tiers.
- [ ] Given user is on `'action'` tab with selected facility, When extracting context, Then `facilityDetails` lists facility name, NPCs present, and services offered.

## Deterministic Verification
- Unit test path: `src/mobile/webmcp/contextExtractor.test.ts`
- Mutation target: `src/mobile/webmcp/contextExtractor.ts`
