// ============================================================
// routes/authRoutes.js - Authentication Routes
// ============================================================

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  registerUser,
  loginUser,
  getUserProfile,
} = require("../controllers/authController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const {
  validateRegister,
  validateLogin,
} = require("../middleware/validateMiddleware");
const { authRateLimit } = require("../middleware/rateLimiter");

// ─── Auth Routes ──────────────────────────────────────────────

// POST /api/auth/register
// Public route - Register a new user
// Middleware chain: authRateLimit → validateRegister → registerUser
router.post("/register", authRateLimit, validateRegister, registerUser);

// POST /api/auth/login
// Public route - Login and get JWT token
// Middleware chain: authRateLimit → validateLogin → loginUser
router.post("/login", authRateLimit, validateLogin, loginUser);

// GET /api/auth/profile
// Private route - Get logged-in user's profile
// Middleware chain: protect (verify JWT) → getUserProfile
router.get("/profile", protect, getUserProfile);

module.exports = router;
