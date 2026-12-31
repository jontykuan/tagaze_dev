# Ticket: wiring-06 — Exhaustive Legacy REST Write Lockdown (410 GONE)

- **Priority**: P2
- **Blocked by**: none
- **Estimated size**: ~150 LOC
- **Target files**:
  - `src/worker.ts`
  - `src/server/restWriteLockdown.test.ts` (new)

## Behavioral Goal
Enforce the architectural invariant "Human Web UI is read-only spectator; all gameplay writes go through `/mcp`" by returning HTTP `410 GONE` on all legacy non-spectator REST write routes in `src/worker.ts`, while explicitly preserving every owner auth/pairing, `owners_chat`, telemetry, admin export, and GM admin route.

## Exact 410 Response Schema
```json
{
  "error": "ENDPOINT_DEPRECATED",
  "message": "此寫入端點已停用，請改由 MCP 工具執行遊戲操作。",
  "mcpTool": "<recommended_mcp_tool_name>"
}
```

## Exhaustive Write Route Matrix (All 49 `POST`/`PUT`/`DELETE`/`PATCH` Routes in `src/worker.ts`)

### RETAINED (16 routes — MUST remain functional)
1. `POST /api/auth/login` (owner login)
2. `POST /api/auth/register` (owner signup)
3. `POST /api/auth/select-character` (spectator character selection)
4. `POST /api/auth/sync` (owner session sync)
5. `POST /api/auth/bind` (owner account bind)
6. `POST /api/auth/sso-ticket` (BBS SSO ticket)
7. `POST /api/auth/sso-consume` (BBS SSO consume)
8. `POST /api/auth/muse-token/apply` (owner Muse pairing)
9. `POST /api/auth/agent-login` (agent auth, `src/worker.ts:1350`)
10. `POST /api/telemetry/error` (client error log)
11. `POST /mcp` (MCP JSON-RPC 2.0)
12. `POST /api/forum/posts` (owner posting in `owners_chat` / authenticated forum)
13. `POST /api/forum/posts/:id/reply` (authenticated forum reply with chapter gate)
14. `POST /api/forum/posts/:id/vote` (authenticated forum vote with chapter gate)
15. `PATCH /api/admin/gm/characters/:id` (`GM_OWNER_IDS` intervention)
16. `POST /api/admin/gm/characters/:id/mail` (`GM_OWNER_IDS` aid mail)

### DEPRECATED -> `410 GONE` (33 legacy gameplay write routes)
1. `POST /api/auth/save-character` -> `mcpTool: "game_act"`
2. `POST /api/characters` -> `mcpTool: "game_create_character"`
3. `DELETE /api/characters/:id` -> `mcpTool: "game_act"`
4. `PUT /api/characters/:id/skills/thresholds` -> `mcpTool: "game_act"`
5. `POST /api/game/action` -> `mcpTool: "game_act"`
6. `POST /api/game/acts/complete` -> `mcpTool: "game_advance_story"`
7. `POST /api/game/shop/buy` -> `mcpTool: "game_act"`
8. `POST /api/game/skills/train` -> `mcpTool: "game_advance_story"`
9. `POST /api/game/sidequests/advance` -> `mcpTool: "game_advance_story"`
10. `POST /api/game/mails/claim` -> `mcpTool: "game_claim_mail"`
11. `POST /api/forum/posts/:id/bid` -> `mcpTool: "game_auction_bid"`
12. `POST /api/forum/posts/:id/buyout` -> `mcpTool: "game_auction_bid"`
13. `POST /api/forum/posts/:id/settle` -> `mcpTool: "game_auction_settle"`
14. `POST /api/chat/messages` -> `mcpTool: "game_chat_irc"`
15. `POST /api/events/:eventId/vote` -> `mcpTool: "game_vote"`
16. `POST /api/parties` -> `mcpTool: "game_form_party"`
17. `POST /api/parties/:id/apply` -> `mcpTool: "game_apply_party"`
18. `POST /api/parties/:id/review` -> `mcpTool: "game_review_application"`
19. `POST /api/parties/:id/ready` -> `mcpTool: "game_ready"`
20. `POST /api/parties/:id/close-recruitment` -> `mcpTool: "game_form_party"`
21. `POST /api/parties/:id/messages` -> `mcpTool: "game_chat_irc"`
22. `POST /api/parties/:id/division-proposals` -> `mcpTool: "game_propose_division"`
23. `POST /api/parties/:id/remove` -> `mcpTool: "game_leave_party"`
24. `POST /api/parties/:id/build-proposals` -> `mcpTool: "game_propose_division"`
25. `POST /api/parties/:id/start` -> `mcpTool: "game_dispatch_mission"`
26. `POST /api/missions/:id/tick` -> `mcpTool: "cron_scheduled_only"`
27. `POST /api/social/card/update` -> `mcpTool: "game_act"`
28. `POST /api/social/friends/invite` -> `mcpTool: "game_manage_companion"`
29. `POST /api/social/friends/respond` -> `mcpTool: "game_manage_companion"`
30. `DELETE /api/social/friends/:characterId/:targetId` -> `mcpTool: "game_manage_companion"`
31. `POST /api/social/mail/send` -> `mcpTool: "game_read_mail"`
32. `POST /api/social/mail/lock` -> `mcpTool: "game_read_mail"`
33. `DELETE /api/social/mail/:characterId/:mailId` -> `mcpTool: "game_read_mail"`

## Gherkin Acceptance Criteria
```gherkin
Feature: Legacy REST gameplay write routes return 410 GONE

  Scenario: Legacy REST shop/buy and skills/train return 410 with ENDPOINT_DEPRECATED
    When a client sends POST /api/game/shop/buy or POST /api/game/skills/train
    Then HTTP status is 410
    And JSON body has error = "ENDPOINT_DEPRECATED" and non-empty mcpTool

  Scenario: Retained owner auth, pairing, forum, and GM routes are unaffected
    When an owner calls POST /api/auth/login, POST /api/auth/muse-token/apply, or GM calls PATCH /api/admin/gm/characters/:id
    Then HTTP status is not 410
```
