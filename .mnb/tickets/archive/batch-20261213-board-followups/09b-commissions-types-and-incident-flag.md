# 09b: Populate types and allowRandomIncidents on All 46 Commissions

**What to build:** Populate explicit `types: CommissionType[]` and `allowRandomIncidents: boolean` on all 46 `SEEDED_COMMISSIONS` in `src/data/commissions.ts` per the exact 46-commission specification below (A/B/C = `false`; D-class = `true` except 5 zero-candidate commissions `CM40204`, `CM40401`, `CM40404`, `CM40215`, `CM40216` = `false`).
**Blocked by:** `08-commission-types-array-expand`
**Target files:** `src/data/commissions.ts`, `tests/domain/commissionTypesIntegrity.test.ts`
**Type / Schema boundary:** Exact 46-commission table:
- `false` (A/B/C story/prologue, 13 entries): `CM40001` (`['rescue']`), `CM40002` (`['subjugation']`), `CM40003` (`['gathering']`), `CM40004` (`['subjugation']`), `CM40006` (`['exploration']`), `CM40007` (`['exploration']`), `CM40101` (`['rescue']`), `CM40102` (`['subjugation']`), `CM40301` (`['transport']`), `CM40302` (`['transport']`), `CM40303` (`['subjugation']`), `CM40304` (`['subjugation']`), `CM40305` (`['transport']`).
- `false` (D-class zero-candidate, 5 entries): `CM40204` (`['subjugation']`), `CM40215` (`['transport']`), `CM40216` (`['transport']`), `CM40401` (`['subjugation']`), `CM40404` (`['subjugation']`).
- `true` (D-class active, 28 entries): `CM40201` (`['gathering']`), `CM40202` (`['gathering']`), `CM40203` (`['gathering']`), `CM40205` (`['subjugation']`), `CM40206` (`['subjugation']`), `CM40207` (`['transport']`), `CM40208` (`['transport']`), `CM40209` (`['gathering']`), `CM40210` (`['gathering']`), `CM40211` (`['gathering']`), `CM40212` (`['subjugation']`), `CM40213` (`['subjugation']`), `CM40214` (`['subjugation']`), `CM40217` (`['gathering']`), `CM40218` (`['gathering']`), `CM40219` (`['gathering']`), `CM40220` (`['subjugation']`), `CM40221` (`['subjugation']`), `CM40222` (`['subjugation']`), `CM40223` (`['transport']`), `CM40224` (`['transport']`), `CM40402` (`['gathering']`), `CM40403` (`['transport']`), `CM40405` (`['gathering']`), `CM40406` (`['transport']`), `CM40407` (`['subjugation']`), `CM40408` (`['gathering']`), `CM40409` (`['exploration']`).
**Size budget:** <= 20 LOC (data property additions on existing 46 entries)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `SEEDED_COMMISSIONS` (`46` entries), When inspected, Then every entry has non-empty `types` and boolean `allowRandomIncidents`, with exactly `28` `true` and `18` `false`.
- [ ] Given `CM40001`, `CM40301`, `CM40002`, and `CM40204`, When `filterApplicableIncidents` runs, Then each returns `0` candidates; Given `CM40201` and `CM40409` (after `09a`), Then each returns `>= 1` candidate.

## Deterministic Verification
- Unit test path: `tests/domain/commissionTypesIntegrity.test.ts`
- Mutation target: `src/data/commissions.ts`
- Mutants to kill:
  - Setting `allowRandomIncidents: true` on `CM40001` or `CM40204` must fail the `28`/`18` count and `0`-candidate assertions.
  - Leaving `types` undefined on any entry must fail the non-empty `types` check.
