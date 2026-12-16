# 10: Extend localization.ts with Entity Display Keys

**What to build:** Extend `LOCALIZATION_DATABASE.zh` and `LOCALIZATION_DATABASE.en` (`SupportedLocale = 'zh' | 'en'`) in `src/data/localization.ts` with bilingual display keys for all 7 map regions (`region.<mapId>.name`), 5 commission types (`commissionType.<typeId>`), and 5 towns (`town.<townId>.name`).
**Blocked by:** `08-commission-types-array-expand`
**Target files:** `src/data/localization.ts`, `src/data/localization.test.ts`
**Type / Schema boundary:** Exact keys in both `zh` and `en`:
- Regions (7): `region.ankala_plains.name` (`'安迦羅平原'` / `'Ankala Plains'`), `region.ankala_sewers.name` (`'安迦羅暗渠'` / `'Ankala Sewers'`), `region.mist_forest.name` (`'薄霧森林'` / `'Mist Forest'`), `region.timeyara_desert.name` (`'提米亞拉沙漠'` / `'Timeyara Desert'`), `region.sios_oasis.name` (`'希歐司綠洲'` / `'Sios Oasis'`), `region.howling_canyon.name` (`'吼叫峽谷'` / `'Howling Canyon'`), `region.ankala_city.name` (`'聖都安迦羅'` / `'Ankala City'`).
- Commission types (5): `commissionType.exploration` (`'探索'` / `'Exploration'`), `commissionType.gathering` (`'採集'` / `'Gathering'`), `commissionType.subjugation` (`'討伐'` / `'Subjugation'`), `commissionType.transport` (`'護運'` / `'Transport'`), `commissionType.rescue` (`'救援'` / `'Rescue'`).
- Towns (5): `town.TW01001.name` (`'聖都安迦羅'` / `'Ankala City'`), `town.TW01002.name` (`'下城區'` / `'Lower District'`), `town.TW01003.name` (`'希歐司綠洲'` / `'Sios Oasis'`), `town.TW01004.name` (`'森之城寨祈魯雅'` / `'Forest Stronghold Qiluya'`), `town.TW01005.name` (`'地下黑市'` / `'Underground Black Market'`).
**Size budget:** <= 20 LOC (data dictionary entries; split into two commits if strict diff check needed)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `LOCALIZATION_DATABASE`, When `getTranslation('region.ankala_plains.name', 'zh')` and `getTranslation('commissionType.exploration', 'en')` are called, Then they return `'安迦羅平原'` and `'Exploration'`, and `src/data/localization.test.ts` passes with `0` missing bilingual keys.
- [ ] Given all 7 regions, 5 commission types, and 5 towns, When queried via `getTranslation(key, 'zh')` and `getTranslation(key, 'en')`, Then none return the raw key string.

## Deterministic Verification
- Unit test path: `src/data/localization.test.ts`
- Mutation target: `src/data/localization.ts`
- Mutants to kill:
  - Omitting `'en'` translation for any `'region.<mapId>.name'` key must fail the bilingual key alignment test in `localization.test.ts`.
  - Missing `'commissionType.rescue'` key must fail the non-fallback assertion.
