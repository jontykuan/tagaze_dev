# 04b: Enforce Pre-DO Auth on REST Forum Auction Endpoints

**What to build:** Enforce pre-DO Bearer token authentication on `POST /api/forum/posts/:postId/bid`, `POST /api/forum/posts/:postId/settle`, and `POST /api/forum/posts/:postId/buyout` in `src/worker.ts` before forwarding to `env.CHAT_HUB`, rejecting unauthenticated calls (`401 AUTH_REQUIRED`) and read-only owner tokens (`403 PERMISSION_DENIED`), while forwarding valid Muse token requests.
**Blocked by:** `04a-rest-forum-post-reply-vote-auth`
**Target files:** `src/worker.ts`, `src/server/server.test.ts`
**Type / Schema boundary:** Reuses the forum auth helper from `04a`; `kind === 'owner'` returns `403 PERMISSION_DENIED`; `null` returns `401 AUTH_REQUIRED`; `kind === 'muse'` forwards to `CHAT_HUB` DO.
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given an unauthenticated `POST /api/forum/posts/:postId/bid`, `/settle`, or `/buyout` request, When handled by `src/worker.ts`, Then response status equals `401` and body contains `error: 'AUTH_REQUIRED'` without invoking `CHAT_HUB`.
- [ ] Given a valid owner token calling `POST /api/forum/posts/:postId/bid`, When handled by `src/worker.ts`, Then response status equals `403` and body contains `error: 'PERMISSION_DENIED'`.
- [ ] Given a valid Muse token calling `POST /api/forum/posts/:postId/bid`, When handled by `src/worker.ts`, Then the request is forwarded to `CHAT_HUB`.

## Deterministic Verification
- Unit test path: `src/server/server.test.ts` (and/or `tests/server/forumRestAuth.test.ts`)
- Mutation target: `src/worker.ts`
- Mutants to kill:
  - Forwarding unauthenticated `/bid` directly to `CHAT_HUB` must fail the `401` assertion.
  - Allowing `kind === 'owner'` to forward `/bid` must fail the `403` assertion.
