# 04: In-Game Forum SSO Launch Button

**What to build:** Add `[在瀏覽器開啟完整看板]` action button in `ForumScreen.tsx` that requests an SSO ticket and opens `/bbs?sso_token=...` in a new window/tab.
**Blocked by:** 02
**Target files:** `src/mobile/screens/ForumScreen.tsx`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given an active player in `ForumScreen`, When the user clicks `[在瀏覽器開啟完整看板]`, Then the client requests `POST /api/auth/sso-ticket` with the current character ID.
- [ ] Given a valid ticket returned, When received, Then it triggers `window.open('/bbs?sso_token=' + ticket, '_blank')`.
- [ ] Given an unauthenticated or network error, When request fails, Then it falls back to opening `/bbs` directly.

## Deterministic Verification
- Component build: `npm run build:web`
- Target file: `src/mobile/screens/ForumScreen.tsx`
