/**
 * In-memory rate limiter for auth endpoints.
 *
 * Uses a sliding-window counter per key (typically client IP).
 * Expired entries are purged automatically every 60 seconds.
 */

interface RateLimitEntry {
  /** Timestamps (ms) of requests within the current window */
  timestamps: number[];
}

interface RateLimitResult {
  /** Whether the request is allowed */
  success: boolean;
  /** How many requests remain in the current window */
  remaining: number;
  /** Unix timestamp (seconds) when the window resets for the oldest request */
  resetAt: number;
}

interface RateLimiterOptions {
  /** Time window in milliseconds */
  windowMs: number;
  /** Maximum number of requests allowed within the window */
  maxRequests: number;
}

export class RateLimiter {
  private readonly store = new Map<string, RateLimitEntry>();
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly cleanupTimer: ReturnType<typeof setInterval>;

  constructor(options: RateLimiterOptions) {
    this.windowMs = options.windowMs;
    this.maxRequests = options.maxRequests;

    // Purge expired entries every 60 seconds to prevent memory leaks
    this.cleanupTimer = setInterval(() => {
      this.cleanup();
    }, 60_000);

    // Allow the Node.js process to exit even if the timer is active
    if (typeof this.cleanupTimer === 'object' && 'unref' in this.cleanupTimer) {
      this.cleanupTimer.unref();
    }
  }

  /**
   * Check whether a request identified by `key` is within the rate limit.
   * Each call counts as a request attempt.
   */
  check(key: string): RateLimitResult {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    const entry = this.store.get(key);

    if (!entry) {
      // First request from this key
      this.store.set(key, { timestamps: [now] });
      return {
        success: true,
        remaining: this.maxRequests - 1,
        resetAt: Math.ceil((now + this.windowMs) / 1000),
      };
    }

    // Remove timestamps outside the current window
    entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

    if (entry.timestamps.length >= this.maxRequests) {
      // Rate limit exceeded — do NOT record this attempt
      const oldestTimestamp = entry.timestamps[0]!;
      const resetAt = Math.ceil((oldestTimestamp + this.windowMs) / 1000);
      return {
        success: false,
        remaining: 0,
        resetAt,
      };
    }

    // Record this request
    entry.timestamps.push(now);

    return {
      success: true,
      remaining: this.maxRequests - entry.timestamps.length,
      resetAt: Math.ceil((entry.timestamps[0]! + this.windowMs) / 1000),
    };
  }

  /** Remove all entries whose timestamps have fully expired. */
  private cleanup(): void {
    const now = Date.now();
    const windowStart = now - this.windowMs;

    for (const [key, entry] of this.store) {
      entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);
      if (entry.timestamps.length === 0) {
        this.store.delete(key);
      }
    }
  }

  /** Tear down the cleanup interval (for tests). */
  destroy(): void {
    clearInterval(this.cleanupTimer);
  }
}

// ---------------------------------------------------------------------------
// Shared singleton instances
// ---------------------------------------------------------------------------

/**
 * Rate limiter for NextAuth endpoints: 5 requests / 60 s per IP.
 */
export const authRateLimiter = new RateLimiter({
  windowMs: 60_000,
  maxRequests: 5,
});

/**
 * Rate limiter for tRPC auth mutations: 5 requests / 60 s per IP.
 * Separate instance so NextAuth and tRPC limits are counted independently.
 */
export const trpcAuthRateLimiter = new RateLimiter({
  windowMs: 60_000,
  maxRequests: 5,
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Extract the client IP address from standard proxy headers.
 * Falls back to `"unknown"` when no IP can be determined.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    // x-forwarded-for may contain a comma-separated list; first entry is client
    const first = forwarded.split(',')[0];
    if (first) return first.trim();
  }

  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp.trim();

  return 'unknown';
}

/**
 * Build a 429 Too Many Requests response with a Retry-After header.
 */
export function rateLimitResponse(resetAt: number): Response {
  const retryAfterSeconds = Math.max(1, resetAt - Math.floor(Date.now() / 1000));

  return new Response(
    JSON.stringify({ error: 'Too many requests' }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': String(retryAfterSeconds),
      },
    },
  );
}
