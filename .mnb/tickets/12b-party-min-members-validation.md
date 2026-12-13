# 12b: Enforce Commission minMembers Bound in Party Creation & Close

**What to build:** Resolve `minMembers = commission?.minMembers ?? 2` in `src/worker.ts` from `SEEDED_COMMISSIONS` using `party.commissionId`, enforce `minMembers <= maxMembers <= 8` on `POST /api/parties` returning `400 INVALID_MAX_MEMBERS`, and pass `minMembers` into `d1Store.closeRecruitment(partyId, leaderCharId, minMembers)` to replace the hardcoded `< 2` check at `d1Store.ts:510` (PR #2 Gap 6).
**Blocked by:** `02b-server-party-commission-id-and-fit`, `12a-commission-min-members-data`
**Target files:** `src/worker.ts`, `src/server/db/d1Store.ts`, `src/server/db/d1Store.test.ts`
**Type / Schema boundary:** `d1Store.closeRecruitment(partyId: string, leaderCharId: string, minMembers = 2)`; `POST /api/parties` returns `400` `{ error: 'INVALID_MAX_MEMBERS', message: '...' }` when `maxMembers < minMembers || maxMembers > 8`.
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given commission `CM40205` (`minMembers: 3`), When `POST /api/parties` is called with `commissionId: 'CM40205'` and `maxMembers: 2`, Then response status equals `400` and body contains `error: 'INVALID_MAX_MEMBERS'`.
- [ ] Given an active recruiting party for `CM40205` (`minMembers: 3`) with `2` current members, When `closeRecruitment` is called with `minMembers = 3`, Then recruitment close is rejected (`400`) and `maxMembers` remains unchanged.
- [ ] Given an active recruiting party for `CM40205` (`minMembers: 3`) with `3` current members and `maxMembers: 5`, When `closeRecruitment` is called with `minMembers = 3`, Then `maxMembers` updates to `3`.

## Deterministic Verification
- Unit test path: `src/server/db/d1Store.test.ts`
- Mutation target: `src/worker.ts`, `src/server/db/d1Store.ts`
- Mutants to kill:
  - Hardcoding `const min = 2` instead of using `minMembers` in `worker.ts` or `d1Store.ts:510` must fail the `CM40205` (`maxMembers: 2` / 2-member close) `400` assertions.
  - Flipping `<` to `<=` on `members.length < minMembers` must fail the 3-member close success assertion.
