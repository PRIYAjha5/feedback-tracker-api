// ============================================================
// models/User.js - User Schema and Model
// ============================================================

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Define the User Schema
const userSchema = new mongoose.Schema(
  {
    // User's full name
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,                  // Remove leading/trailing whitespace
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    // User's email address (must be unique)
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,                // No two users can have the same email
      lowercase: true,             // Store email in lowercase
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email address",
      ],
    },

    // User's password (will be hashed before saving)
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // Don't return password in queries by default
    },

    // User role: 'user' for regular users, 'admin' for administrators
    role: {
      type: String,
      enum: {
        values: ["user", "admin"],
        message: "Role must be either 'user' or 'admin'",
      },
      default: "user", // Default role is regular user
    },
  },
  {
    // Automatically add createdAt and updatedAt fields
    timestamps: true,
  }
);

// ─── Pre-save Middleware (Password Hashing) ───────────────────
// This runs BEFORE saving a user document to the database
userSchema.pre("save", async function (next) {
  // Only hash the password if it has been modified (or is new)
  // This prevents re-hashing on every save (e.g., when updating name)
  if (!this.isModified("password")) {
    return next();
  }

  // Generate a salt (random data added to password before hashing)
  // Salt rounds = 12 means the hashing is done 2^12 = 4096 times (more secure)
  const salt = await bcrypt.genSalt(12);

  // Hash the password with the salt
  this.password = await bcrypt.hash(this.password, salt);

  next(); // Continue to save
});

// ─── Instance Method: Compare Passwords ──────────────────────
// This method is available on every user document
// Used during login to compare entered password with stored hash
userSchema.methods.comparePassword = async function (enteredPassword) {
  // bcrypt.compare() returns true if passwords match, false otherwise
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the User model
const User = mongoose.model("User", userSchema);

module.exports = User;
