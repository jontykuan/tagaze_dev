# ORPHAN_REGISTRY

Deterministic zero-importer production TypeScript registry verified by `scripts/audit_orphans.mjs --verify-registry` (`npm run audit:orphans`).

> Baseline generated on 2026-12-31 right after `wiring-06` (`ccac277`). Once `wiring-01b`, `wiring-01c`, `wiring-03`, `wiring-04`, and `wiring-05` merge into `main`, re-run `node scripts/audit_orphans.mjs` and promote any module with `prodImportCount >= 1` to `WIRED`.

## Entrypoint Roots (never flagged)
- `src/worker.ts`
- `src/server/index.ts`
- `src/mobile/App.tsx`
- `App.tsx`

## Status Definitions
- `WIRED`: Newly wired into production by `wiring-01a`..`wiring-06` (script asserts `prodImportCount >= 1`).
- `PENDING_WIRE`: Active domain/data/mobile/server module awaiting wiring in `wiring-01b`..`wiring-05` or Stage 3/4.
- `DEPRECATED`: Superseded by Workers/MCP architecture or legacy tooling kept only for reference/migration.

## Registry

| Path | Status | Reason |
| --- | --- | --- |
| src/data/scripts/larch_to_quest_toml.ts | DEPRECATED | Superseded offline Larch-to-TOML conversion helper (listed in wiring-07). |
| src/data/suites/Q00001_prologue.ts | DEPRECATED | Superseded static prologue suite; canonical story lives in `storyActs` (listed in wiring-07). |
| src/data/suites/suiteRegistry.ts | DEPRECATED | Registry for superseded static script suites under `src/data/suites/`. |
| src/domain/chat/logger.ts | PENDING_WIRE | Chat logger utility pending Stage 3/4 integration or cleanup. |
| src/domain/combat/affixRegistry.ts | WIRED | Combat affix registry awaiting mission/equipment wiring. |
| src/domain/combat/combatMarkTransformer.ts | PENDING_WIRE | Combat mark transformation helper pending Stage 3/4 combat wiring. |
| src/domain/combat/mitigationPipeline.ts | DEPRECATED | Superseded combat mitigation pipeline (listed in wiring-07). |
| src/domain/combat/spectrumDamageCalculator.ts | WIRED | Four-aspect S/B/P/M damage calculator awaiting mission engine wiring (`wiring-01b`..`05`). |
| src/domain/combat/spectrumDefenseResolver.ts | WIRED | Armor D/MD defense resolver awaiting mission engine wiring (`wiring-01b`..`05`). |
| src/domain/economy/blueprintForgeEngine.ts | WIRED | Blueprint forging engine awaiting town/MCP service wiring. |
| src/domain/economy/economy.ts | PENDING_WIRE | Legacy economy helper pending consolidation or Stage 3/4 wiring. |
| src/domain/economy/facilityServiceEngine.ts | WIRED | Facility turn-in/service engine awaiting town/MCP wiring. |
| src/domain/environment/provider.ts | PENDING_WIRE | Environment provider abstraction pending Stage 3/4 wiring. |
| src/domain/equipment/dualWieldPipeline.ts | PENDING_WIRE | Dual-wield attenuation pipeline awaiting combat/mission wiring. |
| src/domain/event/incidentVoteResolver.ts | PENDING_WIRE | Incident voting resolver awaiting mission/GameRoom wiring. |
| src/domain/faction/awakening.ts | PENDING_WIRE | Faction awakening evaluator pending Stage 3/4 progression wiring. |
| src/domain/forum/auctionEngine.ts | PENDING_WIRE | Pure auction engine helper pending alignment with `src/server/auction/auctionOps.ts`. |
| src/domain/forum/forum.ts | PENDING_WIRE | Pure forum helper pending Stage 3/4 consolidation. |
| src/domain/gambit/dslCompiler.ts | PENDING_WIRE | Intentionally deferred to Stage 3/4 (listed in wiring-07). |
| src/domain/gambit/gambit.ts | PENDING_WIRE | Gambit evaluator pending Stage 3/4 tactical DSL wiring. |
| src/domain/item/autoConsumableEngine.ts | WIRED | Auto-consumable pouch engine awaiting mission tick wiring. |
| src/domain/item/bowArrowPipeline.ts | PENDING_WIRE | Bow/arrow off-hand pipeline awaiting combat wiring. |
| src/domain/item/equipmentValidator.ts | PENDING_WIRE | Equipment constraint validator awaiting MCP/equip wiring. |
| src/domain/item/supplyBoxOpener.ts | WIRED | Supply box opening logic awaiting MCP item-use wiring. |
| src/domain/item/tacticalPouchManager.ts | PENDING_WIRE | Tactical pouch slot manager awaiting mission/equip wiring. |
| src/domain/mission/actionGaugeModifiers.ts | PENDING_WIRE | AG encumbrance/mastery modifiers awaiting mission tick wiring. |
| src/domain/mission/blankTransitionFilter.ts | PENDING_WIRE | Blank token phase transition filter awaiting mission phase wiring. |
| src/domain/mission/carcassDropEvaluator.ts | WIRED | Carcass drop evaluator awaiting mission work-step wiring. |
| src/domain/mission/combatTurnOrderEngine.ts | PENDING_WIRE | Biological entity turn-order engine awaiting mission tick wiring. |
| src/domain/mission/commissionSettlementBridge.ts | PENDING_WIRE | Settlement delta bridge awaiting mission completion wiring. |
| src/domain/mission/contributionInjector.ts | PENDING_WIRE | Six-mark contribution injector awaiting mission tick wiring. |
| src/domain/mission/corpseHarvestConverter.ts | WIRED | Corpse harvest converter awaiting mission work-step wiring. |
| src/domain/mission/corpseTokenSpawner.ts | WIRED | Corpse token spawner awaiting mission defeat wiring. |
| src/domain/mission/dawnstarFlowerDrop.ts | PENDING_WIRE | Intentionally deferred to Stage 3/4 (listed in wiring-07). |
| src/domain/mission/missionEngineFacade.ts | DEPRECATED | Superseded mission engine facade (listed in wiring-07). |
| src/domain/mission/phaseDraw.ts | PENDING_WIRE | Phase draw helper awaiting mission phase wiring. |
| src/domain/mission/phaseTransitionFilter.ts | PENDING_WIRE | Phase transition filter awaiting multi-phase mission wiring. |
| src/domain/mission/phasedActionPool.ts | PENDING_WIRE | Phased action pool helper awaiting mission tick wiring. |
| src/domain/mission/poolClearIncidentEvaluator.ts | PENDING_WIRE | Pool-clear incident trigger evaluator awaiting mission tick wiring. |
| src/domain/mission/skillTokenInteractor.ts | PENDING_WIRE | Skill/token interaction helper awaiting mission tick wiring. |
| src/domain/mission/snapshotStoreInterface.ts | PENDING_WIRE | Mission snapshot store interface pending DO/D1 alignment. |
| src/domain/mission/workInterferenceValidator.ts | PENDING_WIRE | Work-step interference validator awaiting mission tick wiring. |
| src/domain/party/companionRoleManager.ts | PENDING_WIRE | Companion role manager awaiting party/mission wiring. |
| src/domain/protocol/sequenceEvaluator.ts | PENDING_WIRE | ClientCommand sequenceId evaluator pending protocol wiring. |
| src/domain/quest/letterMailBridge.ts | PENDING_WIRE | Letter item to mail bridge awaiting MCP/quest wiring. |
| src/domain/quest/questEngine.ts | PENDING_WIRE | Pure quest engine awaiting story/MCP wiring. |
| src/domain/quest/worldStanceTallyEngine.ts | PENDING_WIRE | World stance tally engine awaiting Stage 3/4 story wiring. |
| src/domain/skill/pouchConditionEvaluator.ts | PENDING_WIRE | Pouch condition evaluator awaiting mission tick wiring. |
| src/domain/skill/slotSequenceEvaluator.ts | PENDING_WIRE | Skill slot 1..4 sequence evaluator awaiting mission tick wiring. |
| src/domain/skills/sanaiSkillTransformer.ts | PENDING_WIRE | Sanai skill transformer pending Stage 3/4 story/skill wiring. |
| src/domain/social/accountArchiveGateway.ts | PENDING_WIRE | Account archive unlock gateway awaiting archive/mission wiring. |
| src/domain/social/archiveFilter.ts | PENDING_WIRE | Archive visibility filter awaiting archive endpoint wiring. |
| src/domain/social/companionManager.ts | PENDING_WIRE | Companion instant-accept manager awaiting MCP social wiring. |
| src/domain/social/mailValidator.ts | PENDING_WIRE | Mail attachment/silver validator awaiting MCP mail wiring. |
| src/domain/story/branchEngine.ts | PENDING_WIRE | Story branch engine pending Stage 3/4 narrative wiring. |
| src/domain/story/vnEventLockGateway.ts | PENDING_WIRE | VN event-lock gateway pending Stage 3/4 narrative wiring. |
| src/domain/talent/talentFusionLiberator.ts | WIRED | Talent fusion liberator awaiting MCP talent wiring. |
| src/domain/talent/talentSynthesisEngine.ts | WIRED | Talent synthesis engine awaiting MCP talent wiring. |
| src/domain/talent/talentToggleManager.ts | WIRED | Talent toggle manager awaiting MCP talent wiring. |
| src/domain/talent/talentUnlockEvaluator.ts | WIRED | Talent unlock evaluator awaiting MCP talent wiring. |
| src/domain/types/prefixNumericIdValidator.ts | PENDING_WIRE | Track 1/2 ID validator awaiting broader runtime adoption. |
| src/domain/types/projections.ts | PENDING_WIRE | Read-model projection types pending spectator UI wiring. |
| src/domain/types/sidequestEntityBinding.ts | PENDING_WIRE | Sidequest entity binding types pending quest wiring. |
| src/mobile/components/terminal/ModeSwitch.tsx | PENDING_WIRE | Spectator/terminal UI component pending view consolidation. |
| src/mobile/components/terminal/TerminalLine.tsx | PENDING_WIRE | Terminal line component pending view consolidation. |
| src/mobile/components/terminal/TextLink.tsx | PENDING_WIRE | Terminal text-link component pending view consolidation. |
| src/mobile/components/terminal/auth/LoginModal.tsx | PENDING_WIRE | Owner login modal component pending spectator auth UI wiring. |
| src/mobile/hooks/useDomain.ts | PENDING_WIRE | Mobile domain hook pending presentation refactor. |
| src/mobile/index.ts | PENDING_WIRE | Mobile barrel export currently unused by Expo entrypoint. |
| src/mobile/theme/terminalCommonStyles.ts | PENDING_WIRE | Shared terminal stylesheet pending component adoption. |
| src/mobile/theme/tokens.ts | PENDING_WIRE | Mobile design tokens pending component adoption. |
| src/mobile/utils/keyedAbortRegistry.ts | PENDING_WIRE | Request abort registry pending mobile API client wiring. |
| src/mobile/utils/singleFlightMutex.ts | PENDING_WIRE | Single-flight mutex utility pending mobile API client wiring. |
| src/mobile/utils/versionHeaders.ts | PENDING_WIRE | Version header helper pending mobile API client wiring. |
| src/server/agent/agentScratchpad.ts | PENDING_WIRE | Agent scratchpad helper pending MCP/agent lifecycle wiring. |
| src/server/auth/forumClaimsBinding.ts | PENDING_WIRE | Forum claims binding helper pending auth refactor/wiring. |
| src/server/auth/rotationEvaluator.ts | PENDING_WIRE | Token rotation evaluator pending auth ops wiring. |
| src/server/auth/zeroEmojiGate.ts | PENDING_WIRE | Server-side zero-emoji guard pending write-path wiring. |
| src/server/db/dataAccessFacade.ts | DEPRECATED | Legacy data access facade superseded by `src/server/db/d1Store.ts`. |
| src/server/db/interfaces/IForumRepository.ts | PENDING_WIRE | Forum repository interface pending D1 repository cleanup. |
| src/server/db/transactionManager.ts | DEPRECATED | Legacy file-DB transaction manager superseded by D1 atomic ops. |
| src/server/engine/commandGateway.ts | DEPRECATED | Legacy Fastify command gateway superseded by MCP `/mcp` tool execution. |
| src/server/engine/deltaPatchEmitter.ts | DEPRECATED | Legacy Fastify delta-patch emitter superseded by DO WebSocket broadcasts. |
| src/test/setup.ts | DEPRECATED | Vitest test setup file located under `src/test/`. |
