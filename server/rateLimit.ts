import type { Request, Response, NextFunction } from 'express';

export interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
  enabled?: boolean;
}

export function createRateLimiter(options: RateLimitOptions) {
  const hits = new Map<string, number[]>();
  const { windowMs, maxRequests, enabled = true } = options;

  return function rateLimitMiddleware(req: Request, res: Response, next: NextFunction): void {
    if (!enabled) {
      next();
      return;
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const cutoff = now - windowMs;

    const recent = (hits.get(ip) ?? []).filter((ts) => ts > cutoff);
    if (recent.length >= maxRequests) {
      const oldest = recent[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: `Too many AI requests in a short window. Please retry in ${retryAfterSec}s.`,
      });
      return;
    }

    recent.push(now);
    hits.set(ip, recent);

    // Opportunistic cleanup so map stays bounded
    if (hits.size > 500) {
      for (const [key, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => ts <= cutoff)) {
          hits.delete(key);
        }
      }
    }

    next();
  };
}
