# 06: Persist SSO Tickets in D1 (Replace In-Process Map)

**What to build:** Add an `SsoTicket` table (`0009_sso_tickets.sql`, `schema.prisma`, and inline `MIGRATIONS` in `d1Store.test.ts:52`) with `d1Store.ts` CRUD methods (`createSsoTicket`, `consumeSsoTicket`), and migrate `src/worker.ts` `/api/auth/sso-ticket` and `/api/auth/sso-consume` off the in-process `ssoTicketService` Map (PR #2 Gap 12), preserving existing `400 / INVALID_OR_EXPIRED_SSO_TICKET` error responses and keeping `src/domain/auth/ssoTicketService.ts` for legacy Fastify tests.
**Blocked by:** `02b-server-party-commission-id-and-fit`
**Target files:** `src/server/prisma/schema.prisma`, `src/server/prisma/migrations/0009_sso_tickets.sql`, `src/server/db/d1Store.ts`, `src/server/db/d1Store.test.ts`, `src/worker.ts`
**Type / Schema boundary:** `SsoTicket { ticket: string (PK), userId: string, characterId: string, expiresAt: string }`; single-use atomic delete-on-consume; expired or missing ticket returns HTTP `400` (`INVALID_OR_EXPIRED_SSO_TICKET`).
**Size budget:** <= 20 LOC (per schema/store/route slice)

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a valid Bearer user + `characterId: 'CH001'` calling `POST /api/auth/sso-ticket`, When handled by `src/worker.ts`, Then an `SsoTicket` row is persisted in D1 with `expiresAt` = now + 5 minutes and response returns `200` with `{ success: true, ssoTicket: 'sso_...' }`.
- [ ] Given a persisted `ssoTicket` in D1, When `POST /api/auth/sso-consume` is called once (even by a fresh `D1Store` instance), Then it returns `200` with `{ token, user, character }` and deletes the row from D1; a second `sso-consume` call with the same ticket returns `400` (`INVALID_OR_EXPIRED_SSO_TICKET`).
- [ ] Given an `SsoTicket` row with `expiresAt < now`, When `POST /api/auth/sso-consume` is called, Then it returns `400` (`INVALID_OR_EXPIRED_SSO_TICKET`) and deletes the expired row.

## Deterministic Verification
- Unit test path: `src/server/db/d1Store.test.ts`
- Mutation target: `src/server/db/d1Store.ts`, `src/worker.ts`
- Mutants to kill:
  - Failing to delete the ticket on first `consumeSsoTicket` must allow replay and fail the second-use `400` assertion.
  - Ignoring `expiresAt < now` check must fail the expiration `400` assertion.
