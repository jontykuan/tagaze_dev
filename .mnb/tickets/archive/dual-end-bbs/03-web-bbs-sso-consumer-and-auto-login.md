# 03: Standalone Web BBS SSO Auto-Login Consumer

**What to build:** Intercept `sso_token` query parameter in `bbs.html` during `init()`, exchange via `/api/auth/sso-consume`, and bootstrap user/character session without manual login.
**Blocked by:** 02
**Target files:** `src/server/web/bbs.html`
**Size budget:** <= 20 LOC

## Acceptance Criteria
- [ ] Given a URL loaded with `?sso_token=sso_xyz`, When `bbs.html` initializes, Then it calls `POST /api/auth/sso-consume` with `{ ssoTicket: "sso_xyz" }`.
- [ ] Given a successful ticket exchange, When the response returns, Then `state.currentUser` and `state.currentCharacter` are populated, session storage is updated, and the URL parameter is cleared.
- [ ] Given an invalid ticket, When exchange fails, Then it falls back gracefully to guest mode without throwing unhandled exceptions.

## Deterministic Verification
- Manual / smoke verification: `GET /bbs?sso_token=...`
- Target file: `src/server/web/bbs.html`
