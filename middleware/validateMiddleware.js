// ============================================================
// middleware/validateMiddleware.js - Input Validation Rules
// ============================================================

const { body, validationResult } = require("express-validator");

// ─── Validation Result Handler ────────────────────────────────
/**
 * handleValidationErrors - Checks if validation failed and returns errors
 *
 * This is used as the LAST step in every validation chain.
 * If there are validation errors, it returns a 400 response.
 * If no errors, it calls next() to proceed.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Format errors into a clean array of messages
    const errorMessages = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed. Please check your input.",
      errors: errorMessages,
    });
  }

  next(); // No errors, proceed
};

// ─── Auth Validation Rules ────────────────────────────────────

/**
 * validateRegister - Validates user registration input
 * Checks: name, email, password
 */
const validateRegister = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(), // Converts to lowercase and removes dots in Gmail

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/\d/)
    .withMessage("Password must contain at least one number"),

  handleValidationErrors, // Always add this at the end
];

/**
 * validateLogin - Validates user login input
 * Checks: email, password
 */
const validateLogin = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(), // Normalize so login matches registered email format

  body("password").notEmpty().withMessage("Password is required"),

  handleValidationErrors,
];

// ─── Feedback Validation Rules ────────────────────────────────

/**
 * validateFeedback - Validates feedback submission input
 * Checks: title, description, category, rating
 */
const validateFeedback = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 5, max: 100 })
    .withMessage("Title must be between 5 and 100 characters"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ min: 10, max: 1000 })
    .withMessage("Description must be between 10 and 1000 characters"),

  body("category")
    .notEmpty()
    .withMessage("Category is required")
    .isIn(["Product", "Service", "Course", "Event", "Website", "Application", "Other"])
    .withMessage("Category must be one of: Product, Service, Course, Event, Website, Application, Other"),

  body("rating")
    .notEmpty()
    .withMessage("Rating is required")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be a whole number between 1 and 5"),

  handleValidationErrors,
];

/**
 * validateFeedbackUpdate - Validates feedback update input
 * All fields are optional but must be valid if provided
 */
const validateFeedbackUpdate = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage("Title must be between 5 and 100 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage("Description must be between 10 and 1000 characters"),

  body("category")
    .optional()
    .isIn(["Product", "Service", "Course", "Event", "Website", "Application", "Other"])
    .withMessage("Invalid category"),

  body("rating")
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5"),

  handleValidationErrors,
];

/**
 * validateStatusUpdate - Validates admin status update
 */
const validateStatusUpdate = [
  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isIn(["Pending", "Reviewed", "Resolved"])
    .withMessage("Status must be one of: Pending, Reviewed, Resolved"),

  handleValidationErrors,
];

/**
 * validateAdminResponse - Validates admin response to feedback
 */
const validateAdminResponse = [
  body("adminResponse")
    .trim()
    .notEmpty()
    .withMessage("Admin response is required")
    .isLength({ min: 5, max: 500 })
    .withMessage("Admin response must be between 5 and 500 characters"),

  handleValidationErrors,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateFeedback,
  validateFeedbackUpdate,
  validateStatusUpdate,
  validateAdminResponse,
};
