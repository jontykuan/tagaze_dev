# 01: SSO Ticket Service Invariant

**What to build:** In-memory single-use SSO ticket generator and validator with 5-minute TTL.
**Blocked by:** None (frontier)
**Target files:** `src/domain/auth/ssoTicketService.ts`, `src/domain/auth/ssoTicketService.test.ts`
**Size budget:** <= 20 LOC core logic

## Acceptance Criteria
- [ ] Given a valid `userId` and `characterId`, When `issueSsoTicket` is invoked, Then it returns a ticket string prefixed with `sso_` with an expiration time 5 minutes in the future.
- [ ] Given a valid unconsumed ticket, When `consumeSsoTicket` is called, Then it returns `{ valid: true, userId, characterId }` and invalidates the ticket.
- [ ] Given an already consumed or expired ticket, When `consumeSsoTicket` is called, Then it returns `{ valid: false }`.

## Deterministic Verification
- Unit test path: `src/domain/auth/ssoTicketService.test.ts`
- Mutation target: `src/domain/auth/ssoTicketService.ts`
