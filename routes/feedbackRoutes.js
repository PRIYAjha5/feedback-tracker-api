// ============================================================
// routes/feedbackRoutes.js - Feedback CRUD Routes
// ============================================================

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  submitFeedback,
  getUserFeedback,
  getSingleFeedback,
  updateFeedback,
  deleteFeedback,
} = require("../controllers/feedbackController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const {
  validateFeedback,
  validateFeedbackUpdate,
} = require("../middleware/validateMiddleware");
const { generalRateLimit, feedbackRateLimit } = require("../middleware/rateLimiter");

// ─── Feedback Routes ──────────────────────────────────────────
// All routes require authentication (protect middleware)

// POST /api/feedback
// Submit new feedback
// Middleware: generalRateLimit → protect → feedbackRateLimit → validateFeedback → submitFeedback
router.post(
  "/",
  generalRateLimit,
  protect,
  feedbackRateLimit,
  validateFeedback,
  submitFeedback
);

// GET /api/feedback
// Get all feedback submitted by the logged-in user
// Supports query params: ?category=Product&status=Pending&rating=5&search=great&sort=-createdAt&page=1&limit=10
router.get("/", generalRateLimit, protect, getUserFeedback);

// GET /api/feedback/:id
// Get a single feedback by ID (must belong to logged-in user)
router.get("/:id", generalRateLimit, protect, getSingleFeedback);

// PUT /api/feedback/:id
// Update feedback (only by the owner)
router.put(
  "/:id",
  generalRateLimit,
  protect,
  validateFeedbackUpdate,
  updateFeedback
);

// DELETE /api/feedback/:id
// Delete feedback (only by the owner)
router.delete("/:id", generalRateLimit, protect, deleteFeedback);

module.exports = router;
