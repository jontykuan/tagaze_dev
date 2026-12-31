# Ticket: wiring-05 — Combat Spectrum Damage, Smooth Mitigation & Affix Adapter

- **Priority**: P2
- **Blocked by**: `wiring-01c`
- **Estimated size**: ~200 LOC
- **Target files**:
  - `src/domain/combat/mitigationPipeline.ts` (mark `@deprecated` per `STANDARDS.md` 5.2)
  - `src/domain/combat/itemAffixAdapter.ts` (new pure adapter)
  - `src/domain/combat/itemAffixAdapter.test.ts` (new)
  - `src/domain/engine/pipeline.ts`
  - `src/server/engine/tickScheduler.ts`

## Behavioral Goal
Wire `spectrumDamageCalculator.ts`, `spectrumDefenseResolver.ts`, `smoothMitigation.ts` (`4000/(4000+DEF)` physical / `1000/(1000+MDEF)` magical per `STANDARDS.md` 5.2), and `affixRegistry.ts` into `TickPipeline` combat resolution, replacing simplified flat math while deprecating the conflicting `mitigationPipeline.ts` (`100/(100+R)`).

## Contracts & Composition Order
1. **Formula Authority (`STANDARDS.md` 5.2)**:
   - `mitigationPipeline.ts` (`100/(100+R)` and `raw - flatArmor`) conflicts with `STANDARDS.md` 5.2 and MUST NOT be wired; annotate `@deprecated` for `wiring-07` registry.
   - All mitigation in `TickPipeline` calls `SmoothMitigation.calculate(rawAttack, defense, k)` (`src/domain/combat/smoothMitigation.ts:4`) with explicit `STANDARDS.md` 5.2 `k` constants (never relying on default `k = 100`):
     - Physical (`S`/`B`/`P`): `k = 4000` (`damage * (4000 / (4000 + targetDef))`)
     - Magical (`M`): `k = 1000` (`damage * (1000 / (1000 + targetMdef))`)
2. **`MasterItem` -> `CombatAffix[]` Adapter (`src/domain/combat/itemAffixAdapter.ts`)**:
   - Pure function `extractCombatAffixesFromItems(items: readonly MasterItem[]): CombatAffix[]`:
     - Maps actual `MasterItem` fields (`src/data/items.ts:19-67`): `item.baseAtk` -> `FLAT_ATTACK`, `item.baseDef` -> `FLAT_ARMOR`, `item.advancedModifiers?.critBonus` -> `INC_PHYSICAL_DMG` (only when > 0), producing deterministic `CombatAffix[]` consumable by `affixRegistry.ts`.
3. **Composition Order in `TickPipeline`**:
   1. Aggregate equipped item affixes via `extractCombatAffixesFromItems` + `affixRegistry`.
   2. Compute raw spectrum damage (`S`/`B`/`P`/`M`) via `spectrumDamageCalculator`.
   3. Resolve defense profile via `spectrumDefenseResolver` + `SmoothMitigation` (`4000/1000`).
   4. Clamp final damage to `>= 1` on hit.

## Gherkin Acceptance Criteria
```gherkin
Feature: STANDARDS 5.2 combat spectrum and smooth mitigation in TickPipeline

  Scenario: Physical attack against 4000 DEF deals exactly 50% damage
    Given raw physical attack = 100 and target DEF = 4000
    When TickPipeline resolves combat damage via SmoothMitigation
    Then final physical damage equals 50 (4000 / (4000 + 4000))

  Scenario: Magical attack against 1000 MDEF deals exactly 50% damage
    Given raw magical attack = 100 and target MDEF = 1000
    When TickPipeline resolves combat damage via SmoothMitigation
    Then final magical damage equals 50 (1000 / (1000 + 1000))

  Scenario: Equipped item with baseAtk increases computed damage via affix adapter
    Given participant equips item with baseAtk = 20 vs no weapon (baseAtk = 0)
    When extractCombatAffixesFromItems and TickPipeline compute damage against identical target
    Then armed participant deals strictly higher damage than unarmed participant
```
