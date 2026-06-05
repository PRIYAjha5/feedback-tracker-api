// ============================================================
// models/Feedback.js - Feedback Schema and Model
// ============================================================

const mongoose = require("mongoose");

// Define the Feedback Schema
const feedbackSchema = new mongoose.Schema(
  {
    // Short title for the feedback
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    // Detailed description of the feedback
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },

    // Category of the feedback (what it's about)
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ["Product", "Service", "Course", "Event", "Website", "Application", "Other"],
        message: "Category must be one of: Product, Service, Course, Event, Website, Application, Other",
      },
    },

    // Rating from 1 (worst) to 5 (best)
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },

    // Current status of the feedback (managed by admin)
    status: {
      type: String,
      enum: {
        values: ["Pending", "Reviewed", "Resolved"],
        message: "Status must be one of: Pending, Reviewed, Resolved",
      },
      default: "Pending", // All new feedback starts as Pending
    },

    // Reference to the User who submitted this feedback
    // This creates a relationship between Feedback and User collections
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId, // MongoDB ObjectId
      ref: "User",                           // References the User model
      required: [true, "Submitted by user is required"],
    },

    // Admin's response to the feedback (optional)
    adminResponse: {
      type: String,
      trim: true,
      maxlength: [500, "Admin response cannot exceed 500 characters"],
      default: null, // No response initially
    },
  },
  {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// ─── Index for Search and Filter Performance ──────────────────
// These indexes speed up common queries
feedbackSchema.index({ title: "text", description: "text" }); // Text search
feedbackSchema.index({ category: 1 });                         // Filter by category
feedbackSchema.index({ status: 1 });                           // Filter by status
feedbackSchema.index({ rating: 1 });                           // Filter by rating
feedbackSchema.index({ submittedBy: 1 });                      // Filter by user
feedbackSchema.index({ createdAt: -1 });                       // Sort by latest

// Create and export the Feedback model
const Feedback = mongoose.model("Feedback", feedbackSchema);

module.exports = Feedback;
