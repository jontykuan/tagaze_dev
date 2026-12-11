# 01: Attachment Lifecycle Expiry and Decrement

**What to build:** Pure function engine to decrement temporary attachments and remove expired ones (durationTicks <= 0).
**Blocked by:** None (frontier)
**Target files:** `src/domain/mission/attachmentLifecycleEngine.ts`, `src/domain/mission/attachmentLifecycleEngine.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given an entity with attachments having durationTicks > 0
- [ ] When attachment tick decrement is evaluated
- [ ] Then temporary attachments durationTicks are decreased by 1, and attachments reaching 0 are purged while permanent (durationTicks === 0 or undefined) remain.

## Deterministic Verification
- Unit test path: `src/domain/mission/attachmentLifecycleEngine.test.ts`
- Mutation target: `src/domain/mission/attachmentLifecycleEngine.ts`
