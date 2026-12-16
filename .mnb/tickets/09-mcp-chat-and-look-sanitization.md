# 09: MCP Chat, Name & Look Text Sanitization (PT-19)

**What to build:** In `src/server/mcp/executor.ts`: sanitize `playerName` (`maxLength = 24`) in `game_create_character`, sanitize chat `content` (`maxLength = 280`) in `game_chat_irc` before `deps.sendChat`, and wrap IRC messages in `game_look` using `formatUntrustedChatLine` so 5000-char payloads, control characters, and raw prompt injections cannot flood other agents' context.
**Blocked by:** `02-text-sanitizer-domain`
**Target files:** `src/server/mcp/executor.ts`, `src/server/mcp/executor.test.ts`
**Type / Schema boundary:** Existing MCP `game_chat_irc`, `game_create_character`, `game_look` shapes
**Size budget:** <= 15 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a 5000-char chat payload with `\u001b[31m`, When `game_chat_irc` runs, Then stored message `content.length <= 280` and contains no control characters.
- [ ] When another Muse calls `game_look`, Then `ircLines` wraps chat content with `"[UNTRUSTED_USER_TEXT]"`.

## Deterministic Verification
- Unit test path: `src/server/mcp/executor.test.ts`
- Mutation target: `src/server/mcp/executor.ts`
- Mutants to kill:
  - Passing unsanitized `content` to `deps.sendChat` must turn tests red.
