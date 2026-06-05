// ============================================================
// middleware/errorMiddleware.js - Global Error Handling Middleware
// ============================================================

/**
 * notFound - Handles requests to undefined routes (404)
 *
 * This middleware runs when no route matches the request URL.
 * It creates an error and passes it to the errorHandler.
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error); // Pass error to the errorHandler middleware
};

/**
 * errorHandler - Centralized error handler for the entire application
 *
 * Express recognizes this as an error handler because it has 4 parameters: (err, req, res, next)
 * Any error passed via next(error) or thrown in async code lands here.
 *
 * Handles common Mongoose errors with friendly messages:
 * - CastError: Invalid MongoDB ObjectId
 * - Duplicate key (code 11000): Unique field already exists
 * - ValidationError: Mongoose schema validation failed
 */
const errorHandler = (err, req, res, next) => {
  // Use the status code already set, or default to 500
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || "Internal Server Error";

  // ── Handle Mongoose CastError (Invalid ObjectId) ──────────
  // Happens when an invalid ID format is passed (e.g., /feedback/abc)
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found. Invalid ID format.";
  }

  // ── Handle Mongoose Duplicate Key Error ───────────────────
  // Happens when trying to create a document with a duplicate unique field (e.g., email)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0]; // Get the duplicate field name
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists. Please use a different ${field}.`;
  }

  // ── Handle Mongoose Validation Error ─────────────────────
  // Happens when schema validations fail (required fields, min/max, etc.)
  if (err.name === "ValidationError") {
    statusCode = 400;
    // Collect all validation error messages into an array
    const errors = Object.values(err.errors).map((val) => val.message);
    message = errors.join(". ");
  }

  // ── Handle JWT Errors ─────────────────────────────────────
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token. Please log in again.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired. Please log in again.";
  }

  // Send the error response
  res.status(statusCode).json({
    success: false,
    message: message,
    // Show stack trace only in development mode (not in production)
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

module.exports = { notFound, errorHandler };
