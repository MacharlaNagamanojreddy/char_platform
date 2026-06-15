import { Request, Response, NextFunction } from "express";

/**
 * Rate Limiting Configuration
 * 
 * Tracks requests per IP address and enforces rate limits
 */

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

/**
 * Rate limit configuration
 */
export const RATE_LIMITS = {
  // General API endpoints: 100 requests per 15 minutes
  api: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
  },
  // Authentication endpoints: 5 requests per 15 minutes
  auth: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 5,
  },
  // File upload: 10 requests per hour
  upload: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 10,
  },
  // Workflow execution: 50 requests per hour
  workflow: {
    windowMs: 60 * 60 * 1000,
    maxRequests: 50,
  },
};

/**
 * Create a rate limit middleware
 */
export function createRateLimiter(config: { windowMs: number; maxRequests: number }) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}`;
    const now = Date.now();

    // Initialize or reset store entry
    if (!store[key] || store[key].resetTime < now) {
      store[key] = {
        count: 0,
        resetTime: now + config.windowMs,
      };
    }

    // Increment request count
    store[key].count++;

    // Set rate limit headers
    res.setHeader("X-RateLimit-Limit", config.maxRequests);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, config.maxRequests - store[key].count));
    res.setHeader(
      "X-RateLimit-Reset",
      new Date(store[key].resetTime).toISOString()
    );

    // Check if limit exceeded
    if (store[key].count > config.maxRequests) {
      res.status(429).json({
        error: "Too many requests",
        retryAfter: Math.ceil((store[key].resetTime - now) / 1000),
      });
      return;
    }

    next();
  };
}

/**
 * Cleanup old entries from store (run periodically)
 */
export function cleanupRateLimitStore() {
  const now = Date.now();
  for (const key in store) {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  }
}

// Run cleanup every hour
setInterval(cleanupRateLimitStore, 60 * 60 * 1000);
