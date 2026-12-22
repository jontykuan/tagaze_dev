# 34: Spectator UI Live Adventure Feed & Owner Monologue Panel

**What to build:** Upgrade the Web/Mobile `[冒險]` spectator upper pane so owners watching their Muse see live status, active mission progress, recent action highlights, and their Muse's private inner monologue instead of a frozen prologue card and 60% empty black void:
1. Add `SpectatorLiveFeed.tsx` under `src/mobile/components/terminal/story/` (pure presentation component consuming props/store state, zero `src/server/` imports, zero hardcoded formulas).
2. Poll `GET /api/spectate/feed` (every 15s when `terminalStore.authToken` is non-empty and on `[冒險]` tab, skipping network calls when `authToken` is empty to keep offline preview & smoke tests clean, with `clearInterval` cleanup on unmount and manual `[重新整理]` trigger) and store `spectatorFeed` in `terminalStore` (updating `currentStoryActId` from feed so `StoryDialogueCard` stays synced with MCP progress).
3. Render in `StoryView.tsx` above the collapsible `[劇情回顧]` / `StoryDialogueCard`:
   - **Live Status Bar**: Muse name, Lv, silver, current facility/region, active party role or mission tick progress (`Tick X / Y`).
   - **Muse Monologue Card (`[繆斯獨白 / 筆記]`)**: displays `museNotes` (owner-only), or a subtle placeholder when empty.
   - **Recent Adventure Feed (`[即時動態]`)**: compact scrollable list of latest 8–10 `recentActivity` entries + active mission `latestLogs`.

**Blocked by:** 33
**Target files:**
- `src/mobile/components/terminal/story/SpectatorLiveFeed.tsx` (new)
- `src/mobile/components/terminal/StoryView.tsx`
- `src/mobile/store/terminalStore.ts`
- `src/mobile/components/terminal/ComponentSmoke.test.tsx`

**Type / Schema boundary:**
- `SpectatorFeedSnapshot` interface in `terminalStore.ts` matching Ticket 33's `GET /api/spectate/feed` JSON response.
- `SpectatorLiveFeed` props: `{ feed: SpectatorFeedSnapshot | null; loading?: boolean; onRefresh?: () => void }`.

**Size budget:** Cohesive slice (<= 220 LOC across 3 source files + 1 test file)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given `SpectatorLiveFeed` renders with a populated `feed` (`museNotes: "決定響應召喚"`, `activeMission: { currentTick: 3, maxTicks: 8 }`, `recentActivity: [{ summary: "前往鍛造鋪" }]`), When mounted via `TestRenderer.create`, Then it renders the Muse name, `Tick 3/8`, `"決定響應召喚"`, and `"前往鍛造鋪"` without throwing.
- [ ] Given `feed` is `null` (offline/unpaired preview), When `StoryView` mounts, Then it gracefully falls back to `StoryChronicleTree` + `StoryDialogueCard` without crashing.
- [ ] `src/mobile/` introduces zero imports from `src/server/` (architecture boundary intact).

## Deterministic Verification
- Unit test path: `src/mobile/components/terminal/ComponentSmoke.test.tsx`
- Mutation targets: `src/mobile/components/terminal/story/SpectatorLiveFeed.tsx`, `src/mobile/components/terminal/StoryView.tsx`
- Mutants to kill:
  - Omitting `museNotes` or `recentActivity` rendering must fail the `SpectatorLiveFeed` smoke assertions.
  - Throwing when `feed` is `null` must fail the fallback smoke test.
