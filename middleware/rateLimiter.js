// ============================================================
// middleware/rateLimiter.js - Rate Limiting Middleware
// ============================================================

const { RateLimiterMemory } = require("rate-limiter-flexible");

// ─── General API Rate Limiter ─────────────────────────────────
/**
 * Limits general API requests to prevent abuse
 * Allows 100 requests per 15 minutes per IP address
 */
const generalLimiter = new RateLimiterMemory({
  points: 100,        // Number of requests allowed
  duration: 15 * 60, // Per 15 minutes (in seconds)
});

/**
 * generalRateLimit - Express middleware for general rate limiting
 */
const generalRateLimit = async (req, res, next) => {
  try {
    // Use IP address as the key; fall back to a generic key if IP is unavailable (e.g. behind proxy)
    const key = req.ip || req.headers["x-forwarded-for"] || "global";
    await generalLimiter.consume(key);
    next(); // Request is within limit, proceed
  } catch (rejRes) {
    // Rate limit exceeded
    return res.status(429).json({
      success: false,
      message: "Too many requests. Please slow down and try again later.",
      retryAfter: Math.ceil(rejRes.msBeforeNext / 1000), // Seconds until reset
    });
  }
};

// ─── Auth Rate Limiter ────────────────────────────────────────
/**
 * Stricter limit for authentication routes to prevent brute force attacks
 * Allows only 10 login/register attempts per 15 minutes per IP
 */
const authLimiter = new RateLimiterMemory({
  points: 10,         // Only 10 attempts allowed
  duration: 15 * 60, // Per 15 minutes
});

/**
 * authRateLimit - Express middleware for auth route rate limiting
 */
const authRateLimit = async (req, res, next) => {
  try {
    const key = req.ip || req.headers["x-forwarded-for"] || "global";
    await authLimiter.consume(key);
    next();
  } catch (rejRes) {
    return res.status(429).json({
      success: false,
      message: "Too many login attempts. Please wait before trying again.",
      retryAfter: Math.ceil(rejRes.msBeforeNext / 1000),
    });
  }
};

// ─── Feedback Submission Rate Limiter ─────────────────────────
/**
 * Limits feedback submissions to prevent spam
 * Allows 20 feedback submissions per hour per IP
 */
const feedbackLimiter = new RateLimiterMemory({
  points: 20,         // 20 submissions allowed
  duration: 60 * 60, // Per 1 hour
});

/**
 * feedbackRateLimit - Express middleware for feedback submission rate limiting
 */
const feedbackRateLimit = async (req, res, next) => {
  try {
    const key = req.ip || req.headers["x-forwarded-for"] || "global";
    await feedbackLimiter.consume(key);
    next();
  } catch (rejRes) {
    return res.status(429).json({
      success: false,
      message: "Too many feedback submissions. Please wait before submitting again.",
      retryAfter: Math.ceil(rejRes.msBeforeNext / 1000),
    });
  }
};

module.exports = { generalRateLimit, authRateLimit, feedbackRateLimit };
