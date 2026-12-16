# 04a: Enforce REST Forum Post, Reply & Vote Write Auth

**What to build:** Enforce Bearer token authentication (`401 AUTH_REQUIRED`) on `POST /api/forum/posts`, `POST /api/forum/posts/:postId/reply`, and `POST /api/forum/posts/:postId/vote` in `src/worker.ts` (PR #2 Gap 7). Accept both owner tokens (`verifyAuthToken`) and Muse tokens (`resolveMcpIdentity` / `VALID_AGENT_KEYS`). Enforce owner-token restrictions: `403 PERMISSION_DENIED` outside `owners_chat`, fixed `authorId: 'owner_' + userId` and `authorName: '某某的主人'`; Muse tokens bind `authorId` to the Muse's character.
**Blocked by:** None (frontier)
**Target files:** `src/worker.ts`, `src/server/server.test.ts`
**Type / Schema boundary:** Helper resolves caller `{ kind: 'owner', userId } | { kind: 'muse', museId, characterId } | null`; unauthenticated write returns `401 AUTH_REQUIRED`; owner token outside `owners_chat` (including reply/vote on non-`owners_chat` posts) returns `403 PERMISSION_DENIED`.
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given an unauthenticated `POST /api/forum/posts`, `POST /api/forum/posts/:postId/reply`, or `POST /api/forum/posts/:postId/vote` request with no `Authorization` header, When handled by `src/worker.ts`, Then response status equals `401` and body contains `error: 'AUTH_REQUIRED'`.
- [ ] Given a valid owner token calling `POST /api/forum/posts` with `boardId: 'announcements'`, When handled by `src/worker.ts`, Then response status equals `403` and body contains `error: 'PERMISSION_DENIED'`.
- [ ] Given a valid owner token calling `POST /api/forum/posts` with `boardId: 'owners_chat'`, When handled by `src/worker.ts`, Then response status equals `200` (or `201`) and stored `authorName` equals `'某某的主人'`.

## Deterministic Verification
- Unit test path: `src/server/server.test.ts` (and/or `tests/server/forumRestAuth.test.ts`)
- Mutation target: `src/worker.ts`
- Mutants to kill:
  - Bypassing the `Authorization` check on `POST /api/forum/posts/:postId/reply` must turn the `401` test red.
  - Allowing owner tokens to post to `'announcements'` must turn the `403` test red.
