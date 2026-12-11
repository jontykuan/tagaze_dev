# 03: Snowflake Generator and Runtime ID Boundary

**What to build:** Fix `createUninitializedCharacter` in `src/domain/character/character.ts` to call `generateSnowflakeCharacterId()`. Ensure `generateSnowflakeCharacterId` outputs consistent snowflake strings conforming to the 18~19 digit specification, resets the millisecond sequence counter properly, and conforms to `RUNTIME_ENTITY_ID_REGEX`.
**Blocked by:** None (frontier)
**Target files:** `src/domain/character/character.ts`, `src/domain/identity/idValidator.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given an uninitialized character creation request, When `createUninitializedCharacter()` is invoked, Then the returned character ID starts with `CH` followed by a valid Snowflake numeric string.
- [ ] Given `RUNTIME_ENTITY_ID_REGEX`, When validating a generated snowflake ID, Then it matches `/^(US|CH|IT|UM|PT)(\d{18,19}|\d{5})$/`.
- [ ] Given rapid sequential snowflake generation within the same millisecond, When generating > 4096 IDs, Then millisecond clock advancement prevents ID collision.

## Deterministic Verification
- Unit test path: `src/domain/social/characterIdGenerator.test.ts`, `src/domain/types/entityId.test.ts`
- Mutation target: `src/domain/character/character.ts`
