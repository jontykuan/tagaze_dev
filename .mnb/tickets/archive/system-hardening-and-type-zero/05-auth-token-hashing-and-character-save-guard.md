# 05: Auth Password Hashing and Character Save Guard

**What to build:** In `src/server/routes/auth.ts`, replace plaintext passwords and hardcoded `'tagaze2026'` with `crypto.scryptSync` password hashing; introduce HMAC-signed tokens; guard `POST /api/auth/save-character` against raw client overwrite of `silver`, `stats`, and `inventory`.
**Blocked by:** 03
**Target files:** `src/server/routes/auth.ts`, `src/server/db/fileDb.ts`
**Size budget:** <= 20 LOC per handler

## Acceptance Criteria
- [ ] Given user registration or login, When storing password, Then a cryptographically hashed string (`scrypt`) is stored instead of plaintext.
- [ ] Given an unknown email attempting login, When providing arbitrary password, Then auto-registration with hardcoded password is eliminated.
- [ ] Given a client attempting `POST /api/auth/save-character`, When payload alters currency or base stats, Then server rejects or ignores client mutations on sensitive properties.

## Deterministic Verification
- Unit test path: `src/server/mutation_security.test.ts`, `src/server/routes/auth.test.ts`
- Mutation target: `src/server/routes/auth.ts`
