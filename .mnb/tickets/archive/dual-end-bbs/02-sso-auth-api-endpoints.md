# 02: Fastify SSO Ticket Endpoints

**What to build:** Server API endpoints `POST /api/auth/sso-ticket` and `POST /api/auth/sso-consume`.
**Blocked by:** 01
**Target files:** `src/server/routes/auth.ts`, `src/server/routes/authSso.test.ts`
**Size budget:** <= 20 LOC per handler

## Acceptance Criteria
- [ ] Given an authenticated player session, When `POST /api/auth/sso-ticket` is called with `{ characterId }`, Then it returns `{ success: true, ssoTicket: "sso_..." }`.
- [ ] Given a valid `ssoTicket`, When `POST /api/auth/sso-consume` is called with `{ ssoTicket }`, Then it returns `{ success: true, token, user, character }`.
- [ ] Given an invalid or reused `ssoTicket`, When `POST /api/auth/sso-consume` is called, Then it returns HTTP 400 with `{ success: false, error: "INVALID_OR_EXPIRED_SSO_TICKET" }`.

## Deterministic Verification
- Unit test path: `src/server/routes/authSso.test.ts`
- Target route: `src/server/routes/auth.ts`
