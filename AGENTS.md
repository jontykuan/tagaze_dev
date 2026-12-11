# AGENTS.md

## 1. Zero-Emoji Enforcement Protocol

- **STRICT PROHIBITION**: Absolutely ZERO Unicode emojis or graphical glyphs are permitted in code, UI strings, logs, dialogue scripts, comments, commits, internal agent thoughts, or outputs.
- **REPLACEMENT STANDARD**: Use plain-text square brackets (e.g., `[NOTICE]`, `[COMPLETED]`, `[PHASE]`, `[ACTION]`, `[VOTE]`, `[ITEM]`) or ASCII symbols (`*`, `▼`, `▲`, `---`).
- **VALIDATION HOOK**: Self-audit every modified file and response before outputting. If any emoji is found, immediately reject and re-render with ASCII equivalents.

---

## 2. Core Operational Principle: "Clarify & Inspect BEFORE Touching Code"

### Root Cause Retrospective of Past Operational Failures:
1. **Schema Guessing & Mental Stale Cache**: In past sessions, property references (such as `currentNode.dialogue` instead of `currentNode.text`, `terminalStore.equippedItems` instead of `inventory.filter(isEquipped)`, `SEEDED_TOWNS` undefined lookups) caused runtime crashes because code was generated based on assumed names rather than directly verifying the underlying interfaces.
2. **Hardcoding Content in View Components**: Defining constant dictionaries (like district names, town labels, origin strings) inside `.tsx` components violated data-driven architecture and broke extensibility for future towns.
3. **Dropping Cross-Module Interactions During Refactoring**: Decoupling 500~2000 line mega-views into smaller components inadvertently severed implicit event transitions (such as auto-switching tabs on story NPC dialogue, auto-switching IRC channels on party creation, and granted narrative item syncing).

### Mandatory Pre-Flight Execution Rules:
- **Rule 2.1 (Schema Pre-Flight Check)**: NEVER guess any store, database, or domain object property. Always view or grep the exact TypeScript interface in `src/domain/` or `src/server/db/gameData.ts` before writing a single line of component code.
- **Rule 2.2 (Requirement Grilling via `/grill-me`)**: When user requirements are underspecified, ambiguous, or open to multiple interpretations, DO NOT assume or rush into coding. Proactively initiate clarification (or invoke the `grill-me` protocol) to nail down exact specifications, UI flows, and edge cases.
- **Rule 2.3 (UI Component Smoke Testing)**: When decomposing or modifying UI components, ensure that every subtab and interaction path is guarded with defensive fallbacks and verified through automated tests to catch `undefined.map` errors before delivery.
- **Rule 2.4 (Data-Driven Self-Audit Standard)**: Every modified file must be rigorously audited before delivery to guarantee strict compliance with data-driven architecture:
  - ZERO hardcoded text strings, dictionaries, or prompt lists inside `.tsx` view components.
  - ZERO special-cased checks on specific act IDs or node indices (e.g., `actId === 'act_00' && nodeIndex === 2`) in generic presenter components; all branch variations MUST be declared via data schema (e.g. `nodeType`, `districtId`, `serviceType`).
  - ZERO direct object mutations on store properties; all state updates must pass through domain actions or store reducer methods.
- **Rule 2.5 (Strict Prohibition on Unrequested Subtext / Parentheses / Annotations)**:
  - Absolutely ZERO unrequested parenthetical annotations `(...)`, English transliterations (e.g. `(Sanctuary)`, `(Foca)`), racial tags, or explanatory small/gray subtext on character names, item titles, facility names, skills, or UI locations unless explicitly mandated by the user.
  - Keep all titles, labels, and names clean and canonical (`[佛卡]`, `[公會酒館]`, `[聖所]`, `[鍛造大師]`).
- **Rule 2.6 (Commission Tactical & Pouch Absolute Lock)**:
  - During commission expeditions and random incidents, gear, skills, party positions, 4-step micro-actions, and tactical pouch slots (`pouchSlots`) are strictly frozen. No UI affordance or domain action may permit changing equipment, skills, or drawing items from the town inventory mid-expedition.
- **Rule 2.7 (Deterministic Incident Voting & Zero-Random Tie-Breaker)**:
  - Incident decisions are strictly resolved via deterministic algorithmic voting (`[AGGRESSIVE]`, `[CAUTIOUS]`, `[FOLLOW]`). Captain votes carry +100% weight (2 votes), and equal ties are broken strictly by the pre-departure `captainDominantBias`. Zero random fallbacks permitted.
- **Rule 2.8 (Classic J/K MMORPG Tone & Vocabulary Standard / 經典日韓系奇幻冒險 MMORPG 語感規範)**:
  - **核心遊戲語感**：全域文字與情境描述全面錨定於經典日韓系奇幻冒險 MMORPG（如《仙境傳說 RO》、《瑪奇 Mabinogi》、《救世者之樹 TOS》、《天堂》）之冒險公會風格——親切、直觀、樸實、充滿探險沉浸感。
  - **嚴禁現代軍事與兵棋詞彙**：絕對禁止「軍械箱」、「行軍」、「前線陣地」、「戰術部署」、「作戰單元」、「部隊」等生硬現代/現代戰爭用語。
  - **標準冒險用語替換**：
    - 物資/容器：採用「鐵皮箱」、「木箱」、「寶箱」、「行囊」、「遺落的貨物」、「補給包」。
    - 行動/旅途：採用「探索」、「前進」、「趕路」、「跋涉」、「穿行」、「巡查」。
    - 團體/遭遇：採用「冒險隊伍」、「小隊」、「同伴」、「魔物」、「魔物群」、「截道」。
    - 戰鬥與退避：採用「拔劍迎戰」、「正面突破」、「迎擊」、「繞行」、「避開魔物」、「撤退」、「牽制」、「掩護」。
  - **嚴禁現代工業與地學術語**：絕對禁止「伴生礦」、「礦體結構」、「作業產能」等生硬科學術語；一律使用經典 MMORPG 直觀冒險用詞：「礦脈」、「露天礦石」、「裂隙礦石」、「藥草」、「魔物殘骸」、「採掘」、「收割」。
  - **「軍」與「戰」字限縮**：僅在經典中世紀/奇幻專有名詞中出現（如「近衛軍」、「十字軍」、「重戰斧」、「戰錘」、「戰技」、「迎戰」）。
- **Rule 2.9 (Anti-Speculative Feature Creep / 嚴禁未授權功能推演與規格腦補)**:
  - **嚴格禁令**：未經使用者明確要求發想時，絕對禁止提出超越既有架構之設計。絕對禁止自主腦補、假定或無端擴展未在 `GLOSSARY.md`、`.mnb/STANDARDS.md`、`.mnb/ARCHITECTURE.md` 或使用者明確指示中定義的遊戲機制或數值系統（例如擅自擴展「NPC 好感度」、「隱藏親密度數值」、「好感傳播演算法」等）。
  - **提案前置隔離**：僅在使用者明確要求發想或探討時，方得以 `[PROPOSAL / 未定案設想]` 標籤獨立隔離提出，並主動向使用者發起確認，嚴禁直接作為現有架構或既定規格輸出。
  - **領域詞彙前置檢索**：提出任何新資料表、新數值指標或新系統欄位前，必須強制檢索 `GLOSSARY.md`。凡未登錄且未經使用者明確指示者，一律視為非法架構腐蝕。

---

## 3. Three-Tier Data-Driven Architecture

Every feature must strictly respect the separation of concerns:

1. **Framework Tier (`src/mobile/components/`, `src/mobile/screens/`)**:
   - Pure presentation and user interaction.
   - Responsible only for subscribing to stores, event dispatching, and loop rendering from data arrays.
   - **STRICTLY FORBIDDEN**: Hardcoding dialogue scripts, story narrative text, town/district constant lists, formulas, or business validation logic inside `.tsx` files.
2. **Domain Runtime Tier (`src/domain/`)**:
   - Pure state machines, token pipelines, event lock evaluators, combat engines, slot validators, and dialogue matchers.
   - Must consist of pure functions or zero-side-effect objects covered by automated unit tests.
3. **Data Tier (`src/server/db/gameData.ts`, `src/domain/world/`, static JSON/TS sheets)**:
   - Single source of truth for static game definitions: Towns, Districts, Facility Prototypes, NPCs, Commissions, Items, Skills, Quest Acts, and Mails.
   - Modifying game content (e.g. changing origin labels, town descriptions, dialogue text) MUST be performed in the Data tier, NEVER in the Framework tier.

---

## 4. Single-Context Source of Truth

- **`GLOSSARY.md`**: The authoritative ubiquitous language, canonical prefix+numeric ID registry, 7 attributes, 13 body slots, 5 token pools, 6 canonical marks, and incident invariants.
- **`CONTEXT.md`**: Master index and gateway redirecting to `GLOSSARY.md` and `.mnb/STANDARDS.md`.
- **`.mnb/STANDARDS.md` & `.mnb/ARCHITECTURE.md`**: Master engineering standards, topological graphs, and combat/settlement pipelines.
- **`docs/adr/`**: Architectural Decision Records documenting core system milestones.
- **`.scratch/<feature>/`**: Feature-level PRDs, issue trackers, and implementation plans.
