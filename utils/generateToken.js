// ============================================================
// utils/generateToken.js - JWT Token Generation Utility
// ============================================================

const jwt = require("jsonwebtoken");

/**
 * generateToken - Creates a signed JWT token for a user
 *
 * @param {string} userId - The MongoDB _id of the user
 * @param {string} role   - The role of the user ('user' or 'admin')
 * @returns {string}      - A signed JWT token string
 *
 * How JWT works:
 * 1. jwt.sign() creates a token with a PAYLOAD (data), SECRET (key), and OPTIONS (expiry)
 * 2. The token has 3 parts: Header.Payload.Signature
 * 3. The server can verify the token using the same SECRET
 * 4. The token expires after JWT_EXPIRES_IN (e.g., 7 days)
 */
const generateToken = (userId, role) => {
  return jwt.sign(
    // PAYLOAD: Data stored inside the token (not sensitive data)
    {
      id: userId,
      role: role,
    },
    // SECRET: Used to sign and verify the token
    process.env.JWT_SECRET,
    // OPTIONS: Token configuration
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "7d", // Token expires in 7 days
    }
  );
};

module.exports = generateToken;
