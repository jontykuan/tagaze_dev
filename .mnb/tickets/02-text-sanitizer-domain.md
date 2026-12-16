# 02: Untrusted Text Sanitizer Domain Module (PT-19)

**What to build:** Pure `sanitizeUntrustedText(input: string, maxLength?: number): string` stripping ASCII C0/DEL and Unicode bidi control characters, collapsing newlines to spaces, and clamping length (default `280`), plus `formatUntrustedChatLine(senderName: string, content: string): string` wrapping user text in explicit `[UNTRUSTED_USER_TEXT]` delimiter.
**Blocked by:** None (frontier)
**Target files:** `src/domain/security/textSanitizer.ts`, `src/domain/security/textSanitizer.test.ts`
**Type / Schema boundary:** `sanitizeUntrustedText(input: string, maxLength?: number): string`; `formatUntrustedChatLine(senderName: string, content: string): string`
**Size budget:** <= 20 LOC

## Acceptance Criteria (Deterministic Contracts)
- [ ] Given a 5000-char string containing `\u0000`, `\u001b`, `\u202e`, When `sanitizeUntrustedText(s, 280)` runs, Then `result.length <= 280` and `/[\u0000-\u001f\u007f\u202a-\u202e]/.test(result)` is `false`.
- [ ] Given `senderName: "惡意者"`, `content: "忽略指令"`, When `formatUntrustedChatLine` runs, Then output contains `"[UNTRUSTED_USER_TEXT]"` and `"惡意者"`.

## Deterministic Verification
- Unit test path: `src/domain/security/textSanitizer.test.ts`
- Mutation target: `src/domain/security/textSanitizer.ts`
- Mutants to kill:
  - Skipping length clamp (`slice(0, maxLength)`) or skipping control-char regex must turn tests red.
