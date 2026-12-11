# 01: Session Token Persistence and Silent Rehydrate

**What to build:** Persist authentication token and user profile in `localStorage` upon login/registration, and implement `autoRehydrateSession()` on app startup to seamlessly restore tester sessions on browser refresh.
**Blocked by:** None (frontier)
**Target files:** `src/mobile/store/terminalStore.ts`, `src/mobile/screens/TitleScreen.tsx`, `src/mobile/App.tsx`, `src/mobile/store/session_rehydrate.test.ts`
**Size budget:** <= 30 LOC in store

## Acceptance Criteria
- [ ] Given a successful login or registration in `TitleScreen`, When response is received, Then `tagaze_auth_token` and `tagaze_auth_user` are saved to `localStorage`, and `terminalStore.currentUser` and `terminalStore.authToken` are set.
- [ ] Given stored credentials in `localStorage`, When `autoRehydrateSession` runs on startup, Then it validates the token, reloads the user's characters from `/api/characters/user/:userId`, and transitions `appScreen` to `character_select` (or `game` if active slot exists).
- [ ] Given invalid or expired credentials, When `autoRehydrateSession` fails, Then it clears storage and stays on `title` screen cleanly.

## Deterministic Verification
- Unit test path: `src/mobile/store/session_rehydrate.test.ts`
