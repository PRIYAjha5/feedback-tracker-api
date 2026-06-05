// ============================================================
// controllers/feedbackController.js - Feedback CRUD Controller
// ============================================================

const Feedback = require("../models/Feedback");

// ─── @desc    Submit new feedback
// ─── @route   POST /api/feedback
// ─── @access  Private (logged-in users only)
const submitFeedback = async (req, res) => {
  try {
    const { title, description, category, rating } = req.body;

    // Create feedback and link it to the logged-in user
    const feedback = await Feedback.create({
      title,
      description,
      category,
      rating,
      submittedBy: req.user._id, // Set from the protect middleware
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully.",
      data: feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error submitting feedback.",
    });
  }
};

// ─── @desc    Get all feedback submitted by the logged-in user
// ─── @route   GET /api/feedback
// ─── @access  Private
const getUserFeedback = async (req, res) => {
  try {
    // Extract query parameters for filtering, sorting, and pagination
    const {
      category,
      status,
      rating,
      search,
      sort = "-createdAt", // Default: newest first
      page = 1,
      limit = 10,
    } = req.query;

    // Build the filter object
    // Always filter by the logged-in user's ID
    const filter = { submittedBy: req.user._id };

    // Add optional filters if provided
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (rating) filter.rating = Number(rating);

    // Text search on title and description
    if (search) {
      filter.$text = { $search: search };
    }

    // Calculate pagination values
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum; // How many documents to skip

    // Execute the query with filters, sorting, and pagination
    const feedbackList = await Feedback.find(filter)
      .sort(sort)           // Sort results (e.g., -createdAt = newest first)
      .skip(skip)           // Skip documents for pagination
      .limit(limitNum)      // Limit number of results per page
      .populate("submittedBy", "name email"); // Include user's name and email

    // Count total matching documents (for pagination metadata)
    const total = await Feedback.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "Feedback fetched successfully.",
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
      data: feedbackList,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error fetching feedback.",
    });
  }
};

// ─── @desc    Get a single feedback by ID
// ─── @route   GET /api/feedback/:id
// ─── @access  Private
const getSingleFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id).populate(
      "submittedBy",
      "name email"
    );

    // Check if feedback exists
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    // Ensure the feedback belongs to the logged-in user
    // After populate(), submittedBy is a User object — access ._id safely
    const ownerId = feedback.submittedBy
      ? feedback.submittedBy._id || feedback.submittedBy
      : null;

    if (!ownerId || ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only view your own feedback.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Feedback fetched successfully.",
      data: feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error fetching feedback.",
    });
  }
};

// ─── @desc    Update feedback (only by the owner)
// ─── @route   PUT /api/feedback/:id
// ─── @access  Private
const updateFeedback = async (req, res) => {
  try {
    // Find the feedback first to check ownership
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    // Only the user who submitted the feedback can update it
    if (feedback.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only update your own feedback.",
      });
    }

    // Only allow updating these fields (not status or adminResponse)
    const { title, description, category, rating } = req.body;
    const updateData = {};
    // Use !== undefined so that falsy-but-valid values (like rating=0) are not skipped
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (category !== undefined) updateData.category = category;
    if (rating !== undefined) updateData.rating = Number(rating);

    // Guard: nothing to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided to update.",
      });
    }

    // Update the feedback document
    // { new: true } returns the updated document instead of the old one
    // { runValidators: true } runs schema validations on the update
    const updatedFeedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Feedback updated successfully.",
      data: updatedFeedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error updating feedback.",
    });
  }
};

// ─── @desc    Delete feedback (only by the owner)
// ─── @route   DELETE /api/feedback/:id
// ─── @access  Private
const deleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    // Only the owner can delete their feedback
    if (feedback.submittedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only delete your own feedback.",
      });
    }

    // Delete the feedback document
    await Feedback.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Feedback deleted successfully.",
      data: null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error deleting feedback.",
    });
  }
};

module.exports = {
  submitFeedback,
  getUserFeedback,
  getSingleFeedback,
  updateFeedback,
  deleteFeedback,
};
