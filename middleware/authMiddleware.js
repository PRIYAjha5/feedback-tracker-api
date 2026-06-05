// ============================================================
// middleware/authMiddleware.js - JWT Authentication Middleware
// ============================================================

const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * protect - Middleware to protect routes that require authentication
 *
 * How it works:
 * 1. Checks if Authorization header exists with "Bearer <token>"
 * 2. Extracts the token from the header
 * 3. Verifies the token using JWT_SECRET
 * 4. Finds the user from the decoded token's ID
 * 5. Attaches the user to req.user for use in controllers
 * 6. Calls next() to proceed to the actual route handler
 */
const protect = async (req, res, next) => {
  // Check if Authorization header exists and starts with "Bearer"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Extract token from "Bearer <token>"
      // Split by space: ["Bearer", "<token>"] → take index [1]
      const token = req.headers.authorization.split(" ")[1];

      // Verify the token using the secret key
      // If token is invalid or expired, this throws an error
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user by ID stored in the token payload
      // .select("-password") excludes the password field from the result
      req.user = await User.findById(decoded.id).select("-password");

      // If user no longer exists (deleted after token was issued)
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found. Token is invalid.",
        });
      }

      // Proceed to the next middleware or route handler
      return next();
    } catch (error) {
      // Token verification failed (expired, tampered, etc.)
      return res.status(401).json({
        success: false,
        message: "Not authorized. Token is invalid or expired.",
      });
    }
  }

  // No Authorization header or it doesn't start with "Bearer"
  return res.status(401).json({
    success: false,
    message: "Not authorized. No token provided.",
  });
};

module.exports = { protect };
