import { describe, expect, it } from 'vitest';
import { RateLimiter } from './rateLimiter';

describe('RateLimiter', () => {
  it('allows up to limit calls within window and blocks the next with retryAfterMs', () => {
    const limiter = new RateLimiter();
    expect(limiter.check('k1', 100, 3, 1000)).toEqual({ allowed: true, remaining: 2, retryAfterMs: 0 });
    expect(limiter.check('k1', 100, 3, 1000)).toEqual({ allowed: true, remaining: 1, retryAfterMs: 0 });
    expect(limiter.check('k1', 100, 3, 1000)).toEqual({ allowed: true, remaining: 0, retryAfterMs: 0 });
    expect(limiter.check('k1', 200, 3, 1000)).toEqual({ allowed: false, remaining: 0, retryAfterMs: 900 });
  });

  it('evicts expired timestamps and allows calls again after windowMs', () => {
    const limiter = new RateLimiter();
    limiter.check('k1', 100, 3, 1000);
    limiter.check('k1', 100, 3, 1000);
    limiter.check('k1', 100, 3, 1000);
    expect(limiter.check('k1', 1101, 3, 1000)).toEqual({ allowed: true, remaining: 2, retryAfterMs: 0 });
  });

  it('isolates different keys', () => {
    const limiter = new RateLimiter();
    expect(limiter.check('k1', 100, 1, 1000).allowed).toBe(true);
    expect(limiter.check('k1', 100, 1, 1000).allowed).toBe(false);
    expect(limiter.check('k2', 100, 1, 1000).allowed).toBe(true);
  });
});
