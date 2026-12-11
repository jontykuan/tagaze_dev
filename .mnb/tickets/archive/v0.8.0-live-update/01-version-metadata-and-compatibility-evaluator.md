# 01: Version Metadata & Compatibility Evaluator

**What to build:** Set package version to 0.8.0. Provide pure domain evaluator `evaluateVersionCompatibility` with `APP_VERSION = '0.8.0'` and `DATA_SCHEMA_VERSION = '20261029.01'`, supporting backward-compatible fallback when headers are missing.
**Blocked by:** None (frontier)
**Target files:** `package.json`, `src/domain/config/versionConfig.ts`, `src/domain/config/versionConfig.test.ts`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given missing client version headers, When evaluated, Then returns `{ status: 'COMPATIBLE', appVersion: '0.8.0', dataVersion: '20261029.01' }`.
- [ ] Given exact matching version headers, When evaluated, Then returns `{ status: 'COMPATIBLE' }`.
- [ ] Given matching app version but outdated data version, When evaluated, Then returns `{ status: 'SOFT_UPDATE', notice: 'DATA_OUTDATED' }`.
- [ ] Given major/minor mismatched client app version (e.g. 0.7.0), When evaluated, Then returns `{ status: 'HARD_UPDATE', requiredVersion: '0.8.0' }`.

## Deterministic Verification
- Unit test path: `src/domain/config/versionConfig.test.ts`
- Mutation target: `src/domain/config/versionConfig.ts`
