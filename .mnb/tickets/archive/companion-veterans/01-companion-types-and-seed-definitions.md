# 01: Companion Types and Seed Definitions

**What to build:** Extend `MasterFriend` schema with `friendType: 'COMPANION' | 'MOCK_PLAYER'` and `status: 'active' | 'on_journey'`. Register the 4 canonical story companions (`CH000000000000000101` ~ `104`: 波波米勒, 安達姆, 帕孚拉底, 亞德菈) in `src/data/friends.ts`.
**Blocked by:** None (frontier)
**Target files:** `src/data/friends.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given `src/data/friends.ts`, when inspected, then `SEEDED_FRIENDS` contains the 4 companions with `friendType: 'COMPANION'` and their canonical attributes.
- [ ] Given any of the 4 companion objects, when queried, then their IDs match `CH000000000000000101` ~ `104`.

## Deterministic Verification
- Unit test path: `src/data/friends_companion.test.ts`
- Mutation target: `src/data/friends.ts`
