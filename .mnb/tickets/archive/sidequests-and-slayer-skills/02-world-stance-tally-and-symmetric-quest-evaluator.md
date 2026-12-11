# 02: World Stance Tally & Symmetric Quest Track Evaluator

**What to build:** Create `src/domain/quest/worldStanceTallyEngine.ts` to evaluate symmetric quest access across factions, enforce per-quest dual-track exclusivity (`skill` vs `blueprint`), and aggregate global player stance votes (`RESTORATION` vs `KINGDOM`) independent of initial faction.
**Blocked by:** None (frontier)
**Target files:** `src/domain/quest/worldStanceTallyEngine.ts`, `src/domain/quest/worldStanceTallyEngine.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given any character regardless of `stirSecretKey`, When evaluating symmetric side-quest entry perspective, Then characters with `stirSecretKey === true` receive the `'restoration_entry'` hook and others receive `'kingdom_entry'`, while both access the same quest line and reward tracks.
- [ ] Given a list of player stance choices (`'RESTORATION'` or `'KINGDOM'`) across characters of any faction, When `tallyWorldStance` is called, Then it returns exact counts and dominant future main-quest direction (`'RESTORATION'`, `'KINGDOM'`, or `'TIE'`).
- [ ] Given a character who has selected track `'skill'` or `'blueprint'` for a quest line, When attempting to claim the opposite track in the same quest line, Then `canSelectQuestRewardTrack` returns `false`.

## Deterministic Verification
- Unit test path: `src/domain/quest/worldStanceTallyEngine.test.ts`
- Mutation target: `src/domain/quest/worldStanceTallyEngine.ts`
