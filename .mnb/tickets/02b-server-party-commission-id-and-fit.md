# 02b: Server Party Commission ID & Fit Lookup

**What to build:** Add `commissionId?: string` to `Party` (`src/domain/mission/types.ts`, Prisma schema, D1 migration `0008_party_commission_id.sql`, `d1Store.ts`, `d1Store.test.ts` inline DDL), persist it in `POST /api/parties` (`src/worker.ts`) and `game_form_party` (`src/server/mcp/executor.ts`), and resolve `party.commissionId` in `findCommissionForDestination` / `computeFit` (`src/server/party/fit.ts`).
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/types.ts`, `src/server/prisma/schema.prisma`, `src/server/prisma/migrations/0008_party_commission_id.sql`, `src/server/db/d1Store.ts`, `src/server/db/d1Store.test.ts`, `src/worker.ts`, `src/server/mcp/executor.ts`, `src/server/party/fit.ts`, `src/server/party/fit.test.ts`
**Type / Schema boundary:** `Party.commissionId?: string`; `findCommissionForDestination(destination: string, commissionId?: string)` checks `commissionId` first against `SEEDED_COMMISSIONS`; all 3 `findCommissionForDestination` call sites in `executor.ts` pass `party.commissionId`.
**Size budget:** <= 20 LOC (per schema/store/fit/caller seam)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a D1 `Party` row created with `commissionId: 'CM40002'` and `destination: 'free text'`, When `computeFit` / `findCommissionForDestination('free text', 'CM40002')` runs, Then it resolves `CM40002` from `SEEDED_COMMISSIONS` rather than returning `undefined`.
- [ ] Given `POST /api/parties` or MCP `game_form_party` called with `commissionId: 'CM40201'`, When stored in D1 via `d1Store`, Then `getPartyById` returns `commissionId: 'CM40201'`.

## Deterministic Verification
- Unit test path: `src/server/party/fit.test.ts`, `src/server/db/d1Store.test.ts`
- Mutation target: `src/server/party/fit.ts`, `src/server/db/d1Store.ts`
- Mutants to kill:
  - Ignoring `commissionId` in `findCommissionForDestination` must fail the `'CM40002'` resolution assertion.
  - Dropping `commissionId` during `d1Store` `createParty` / `getPartyById` round-trip must fail the persistence assertion.
