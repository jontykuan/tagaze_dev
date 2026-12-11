# 08: Migrate Attachments, Monsters, Creatures, Talents, Mails, Friends

**What to build:** Upgrade remaining data files to uniform 2-letter + 5-digit format:
- `attachments.ts`: `AT10001` (Buffs), `AT20001` (Debuffs)
- `monsters.ts`: `MO11001 ~ MO84001`
- `creatures.ts`: `CR01001 ~ CR02002`
- `talents/masterTalents.ts`: `TL11001 ~ TL63999`
- `mails.ts`: `ML00001 ~ ML00008`
- `friends.ts`: `CH10002 ~ CH10008`
**Blocked by:** 04, 05, 06
**Target files:**
- `src/data/attachments.ts`
- `src/data/monsters.ts`
- `src/data/creatures.ts`
- `src/data/talents/masterTalents.ts`
- `src/data/mails.ts`
- `src/data/friends.ts`
**Size budget:** Wide refactor (data migration + tests)

## Acceptance Criteria
- [ ] Given `ATTACHMENT_DEFINITIONS`, When audited, Then every attachment ID matches `^AT\d{5}$`.
- [ ] Given `SEEDED_MONSTERS` and `SEEDED_CREATURES`, When audited, Then IDs match `^MO\d{5}$` and `^CR\d{5}$`.
- [ ] Given `MASTER_TALENTS`, When audited, Then IDs match `^TL\d{5}$`.
- [ ] Given `SEEDED_MAILS` and `SEEDED_FRIENDS`, When audited, Then IDs match `^ML\d{5}$` and `^CH\d{5}$`.

## Deterministic Verification
- Unit test path: `src/data/talents/talents.test.ts`, `src/data/attachments.test.ts`, `src/data/monsters.test.ts`
- Mutation target: `src/data/attachments.ts`, `src/data/talents/masterTalents.ts`
