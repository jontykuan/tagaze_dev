# 04: Snapshot Store Interface & In-Memory Adapter

**What to build:** Define `ISnapshotStore` interface for mission departure snapshots and provide `InMemorySnapshotStore` default implementation to reserve seams for future Redis migration.
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/snapshotStoreInterface.ts`, `src/domain/mission/snapshotStoreInterface.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a mission departure snapshot, When saved to snapshot store, Then can be retrieved by missionId.
- [ ] Given a saved snapshot, When deleted, Then retrieval returns undefined.
- [ ] Given unknown missionId, When requested, Then returns undefined.

## Deterministic Verification
- Unit test path: `src/domain/mission/snapshotStoreInterface.test.ts`
- Mutation target: `src/domain/mission/snapshotStoreInterface.ts`
