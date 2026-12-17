export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export class RateLimiter {
  private readonly hits = new Map<string, number[]>();

  check(key: string, nowMs: number, limit: number, windowMs: number): RateLimitResult {
    const cutoff = nowMs - windowMs;
    const timestamps = (this.hits.get(key) ?? []).filter((t) => t > cutoff);
    if (timestamps.length >= limit) {
      this.hits.set(key, timestamps);
      return { allowed: false, remaining: 0, retryAfterMs: timestamps[0] + windowMs - nowMs };
    }
    timestamps.push(nowMs);
    this.hits.set(key, timestamps);
    return { allowed: true, remaining: limit - timestamps.length, retryAfterMs: 0 };
  }
}
