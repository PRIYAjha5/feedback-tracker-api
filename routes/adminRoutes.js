// ============================================================
// routes/adminRoutes.js - Admin Management Routes
// ============================================================

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  getAllFeedback,
  updateFeedbackStatus,
  respondToFeedback,
  adminDeleteFeedback,
  getFeedbackAnalytics,
} = require("../controllers/adminController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");
const {
  validateStatusUpdate,
  validateAdminResponse,
} = require("../middleware/validateMiddleware");
const { generalRateLimit } = require("../middleware/rateLimiter");

// ─── Admin Routes ─────────────────────────────────────────────
// ALL admin routes require: protect (JWT auth) + adminOnly (admin role check)

// GET /api/admin/feedback
// Get all feedback with optional filters
// Query params: ?category=Product&status=Pending&rating=5&search=text&sort=-createdAt&page=1&limit=10
router.get("/feedback", generalRateLimit, protect, adminOnly, getAllFeedback);

// GET /api/admin/analytics
// Get feedback analytics and reports
router.get("/analytics", generalRateLimit, protect, adminOnly, getFeedbackAnalytics);

// PATCH /api/admin/feedback/:id/status
// Update feedback status (Pending → Reviewed → Resolved)
router.patch(
  "/feedback/:id/status",
  generalRateLimit,
  protect,
  adminOnly,
  validateStatusUpdate,
  updateFeedbackStatus
);

// PATCH /api/admin/feedback/:id/respond
// Add admin response to feedback
router.patch(
  "/feedback/:id/respond",
  generalRateLimit,
  protect,
  adminOnly,
  validateAdminResponse,
  respondToFeedback
);

// DELETE /api/admin/feedback/:id
// Delete inappropriate feedback
router.delete(
  "/feedback/:id",
  generalRateLimit,
  protect,
  adminOnly,
  adminDeleteFeedback
);

module.exports = router;
