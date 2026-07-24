/**
 * In-Memory Sliding Window Rate Limiter Middleware for Express
 * Prevents brute force attacks, OTP spam, sync abuse, and AI billing exhaustion.
 */

const rateStores = new Map();

export function createRateLimiter({ windowMs = 15 * 60 * 1000, maxRequests = 100, message = 'Too many requests, please try again later.' }) {
  return function rateLimiter(req, res, next) {
    const key = req.session?.user?.id || req.ip || req.headers['x-forwarded-for'] || 'unknown_client';
    const now = Date.now();

    if (!rateStores.has(key)) {
      rateStores.set(key, []);
    }

    const timestamps = rateStores.get(key).filter(ts => now - ts < windowMs);
    timestamps.push(now);
    rateStores.set(key, timestamps);

    if (timestamps.length > maxRequests) {
      return res.status(429).json({
        error: message,
        retryAfterSeconds: Math.ceil((timestamps[0] + windowMs - now) / 1000),
      });
    }

    next();
  };
}

// Cleanup stale timestamps periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, timestamps] of rateStores.entries()) {
    const valid = timestamps.filter(ts => now - ts < 24 * 60 * 60 * 1000);
    if (valid.length === 0) {
      rateStores.delete(key);
    } else {
      rateStores.set(key, valid);
    }
  }
}, 30 * 60 * 1000);
