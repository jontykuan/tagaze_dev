# 02: Attachment DOT and HOT Periodic Resolver

**What to build:** Pure function calculating periodic damage (poison, bleed, burn) and restoration (regen, meditation) per tick.
**Blocked by:** 01-attachment-lifecycle-types-and-expiry
**Target files:** `src/domain/mission/attachmentDotHotResolver.ts`, `src/domain/mission/attachmentDotHotResolver.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given an entity bearing poison, bleed, or burn attachments
- [ ] When DOT/HOT periodic resolution runs
- [ ] Then hpDelta reflects percentage and flat dot damage, while regen/meditation adds HP and MP respectively.

## Deterministic Verification
- Unit test path: `src/domain/mission/attachmentDotHotResolver.test.ts`
- Mutation target: `src/domain/mission/attachmentDotHotResolver.ts`
