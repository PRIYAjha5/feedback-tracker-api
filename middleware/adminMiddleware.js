// ============================================================
// middleware/adminMiddleware.js - Admin Authorization Middleware
// ============================================================

/**
 * adminOnly - Middleware to restrict access to admin users only
 *
 * IMPORTANT: This middleware must be used AFTER the 'protect' middleware
 * because it relies on req.user being set by protect.
 *
 * How it works:
 * 1. protect middleware runs first → sets req.user
 * 2. adminOnly checks if req.user.role === 'admin'
 * 3. If yes → proceed to the route handler
 * 4. If no → return 403 Forbidden
 *
 * Usage in routes:
 *   router.get('/admin/feedback', protect, adminOnly, getAllFeedback)
 */
const adminOnly = (req, res, next) => {
  // Check if user is authenticated and has admin role
  if (req.user && req.user.role === "admin") {
    // User is an admin, allow access
    next();
  } else {
    // User is not an admin, deny access
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required.",
    });
  }
};

module.exports = { adminOnly };
