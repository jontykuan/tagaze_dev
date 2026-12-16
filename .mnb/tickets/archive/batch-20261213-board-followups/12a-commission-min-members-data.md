# 12a: Add minMembers Field to MasterCommission Data

**What to build:** Add `minMembers?: number` to `MasterCommission` and populate `minMembers` equal to `recommendedMembers` (fallback `2` if `recommendedMembers` is omitted) on all 46 entries in `src/data/commissions.ts` (PR #2 Gap 6 data source).
**Blocked by:** None (frontier)
**Target files:** `src/data/commissions.ts`, `tests/domain/commissionMinMembersData.test.ts`
**Type / Schema boundary:** `MasterCommission.minMembers?: number`; every entry in `SEEDED_COMMISSIONS` has `minMembers === (entry.recommendedMembers ?? 2)`.
**Size budget:** <= 20 LOC (interface field + data property population across existing entries)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `SEEDED_COMMISSIONS` (`46` entries), When inspected, Then every entry defines numeric `minMembers` equal to its `recommendedMembers` (e.g., `CM40304` = `1`, `CM40201` = `2`, `CM40205` = `3`, `CM40208` = `4`).

## Deterministic Verification
- Unit test path: `tests/domain/commissionMinMembersData.test.ts`
- Mutation target: `src/data/commissions.ts`
- Mutants to kill:
  - Leaving `minMembers` undefined on `CM40205` or setting it to `2` instead of `3` must fail the equality assertion.
