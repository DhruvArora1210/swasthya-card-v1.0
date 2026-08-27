import { Request, Response, NextFunction } from "express";

/**
 * Storage adapter interface for distributed rate limiting (e.g. Redis, Memcached)
 */
export interface RateLimitStore {
  increment(key: string, windowMs: number): Promise<{ count: number; resetTime: number }>;
  reset?(key: string): Promise<void>;
}

/**
 * In-Memory Rate Limit Store Implementation for V1 Development / Single-Instance Deployment
 */
export class MemoryRateLimitStore implements RateLimitStore {
  private requests = new Map<string, { count: number; resetTime: number }>();
  private cleanupTimer: NodeJS.Timeout;

  constructor() {
    this.cleanupTimer = setInterval(() => {
      const now = Date.now();
      for (const [key, record] of this.requests.entries()) {
        if (now > record.resetTime) {
          this.requests.delete(key);
        }
      }
    }, 60000);
    if (this.cleanupTimer.unref) {
      this.cleanupTimer.unref();
    }
  }

  async increment(key: string, windowMs: number): Promise<{ count: number; resetTime: number }> {
    const now = Date.now();
    const record = this.requests.get(key);

    if (!record || now > record.resetTime) {
      const newRecord = { count: 1, resetTime: now + windowMs };
      this.requests.set(key, newRecord);
      return newRecord;
    }

    record.count++;
    return record;
  }

  async reset(key: string): Promise<void> {
    this.requests.delete(key);
  }
}

export interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
  store?: RateLimitStore;
}

// Default shared in-memory store
const defaultStore = new MemoryRateLimitStore();

/**
 * Factory function creating Express rate-limiting middleware backed by RateLimitStore
 */
export function createRateLimiter(options: RateLimitOptions) {
  const store = options.store || defaultStore;

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ip =
        (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.ip || "127.0.0.1";
      const bucketKey = `${ip}:${req.baseUrl || req.path.split("/")[2] || "root"}`;
      const now = Date.now();

      const record = await store.increment(bucketKey, options.windowMs);

      if (record.count > options.max) {
        const retryAfter = Math.max(1, Math.ceil((record.resetTime - now) / 1000));
        res.setHeader("Retry-After", retryAfter);
        return res.status(429).json({
          success: false,
          error: "RATE_LIMIT_EXCEEDED",
          message: options.message || "Too many requests. Please slow down and try again shortly.",
          retryAfterSeconds: retryAfter,
        });
      }

      next();
    } catch (err) {
      // Fail open on rate limiter failure to prevent denial of service on legitimate users
      console.error("Rate limiter evaluation error:", err);
      next();
    }
  };
}
