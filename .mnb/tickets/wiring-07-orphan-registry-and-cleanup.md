# Ticket: wiring-07 — Reproducible Orphan Audit Script & 100% Orphan Registry

- **Priority**: P2
- **Blocked by**: `wiring-01b`, `wiring-01c`, `wiring-03`, `wiring-04`, `wiring-05`, `wiring-06`
- **Estimated size**: ~160 LOC
- **Target files**:
  - `scripts/audit_orphans.mjs` (new)
  - `docs/ops/ORPHAN_REGISTRY.md` (new)
  - `package.json` (add `"audit:orphans": "node scripts/audit_orphans.mjs --verify-registry"`)

## Behavioral Goal
Provide an in-repo deterministic static import scanner (`scripts/audit_orphans.mjs`) that scans all non-test production TypeScript files under `src/` and verifies every zero-importer file is explicitly classified in `docs/ops/ORPHAN_REGISTRY.md` as `WIRED`, `PENDING_WIRE`, or `DEPRECATED` (with rationale and target phase), eliminating manual re-audits.

## Classification Rules
- Entrypoints treated as roots (never flagged as orphans): `src/worker.ts`, `src/server/index.ts`, `src/mobile/App.tsx`, `App.tsx`.
- Status values in `docs/ops/ORPHAN_REGISTRY.md` Markdown table (`| Path | Status | Reason |`):
  - `WIRED`: Newly wired by `wiring-01a`..`wiring-06` (script asserts import count >= 1).
  - `PENDING_WIRE`: Intentionally deferred to Stage 3/4 (e.g. `src/domain/gambit/dslCompiler.ts`, `src/domain/mission/dawnstarFlowerDrop.ts`).
  - `DEPRECATED`: Superseded by Workers/MCP architecture (e.g. `src/domain/mission/unifiedMissionEngine.ts`, `src/domain/mission/missionEngineFacade.ts`, `src/domain/combat/mitigationPipeline.ts`, `src/data/suites/Q00001_prologue.ts`, `src/data/scripts/larch_to_quest_toml.ts`).

## Gherkin Acceptance Criteria
```gherkin
Feature: Deterministic orphan registry verification

  Scenario: Registry covers 100% of zero-importer prod files
    When "node scripts/audit_orphans.mjs --verify-registry" is executed
    Then exit code is 0
    And unclassifiedOrphanCount equals 0
    And every file marked "WIRED" has prodImportCount >= 1

  Scenario: Adding an unclassified orphan file causes verification failure
    Given a new unimported file exists under src/domain/ not listed in ORPHAN_REGISTRY.md
    When "node scripts/audit_orphans.mjs --verify-registry" is executed
    Then exit code is 1 and stdout names the unclassified file path
```
