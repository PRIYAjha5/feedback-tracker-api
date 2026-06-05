// ============================================================
// controllers/adminController.js - Admin Management Controller
// ============================================================

const Feedback = require("../models/Feedback");

// ─── @desc    Get ALL feedback (admin view with filters)
// ─── @route   GET /api/admin/feedback
// ─── @access  Private/Admin
const getAllFeedback = async (req, res) => {
  try {
    const {
      category,
      status,
      rating,
      search,
      sort = "-createdAt", // Default: newest first
      page = 1,
      limit = 10,
    } = req.query;

    // Build filter object (admin can see ALL feedback, no user restriction)
    const filter = {};

    if (category) filter.category = category;
    if (status) filter.status = status;
    if (rating) filter.rating = Number(rating);

    // Text search across title and description
    if (search) {
      filter.$text = { $search: search };
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Fetch feedback with user details populated
    const feedbackList = await Feedback.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .populate("submittedBy", "name email role"); // Include submitter's info

    const total = await Feedback.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "All feedback fetched successfully.",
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
      message: error.message || "Server error fetching all feedback.",
    });
  }
};

// ─── @desc    Update feedback status (Pending → Reviewed → Resolved)
// ─── @route   PATCH /api/admin/feedback/:id/status
// ─── @access  Private/Admin
const updateFeedbackStatus = async (req, res) => {
  try {
    const { status } = req.body;

    // First check if the feedback exists before updating
    const exists = await Feedback.findById(req.params.id);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    // Now update and return the new document
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate("submittedBy", "name email");

    res.status(200).json({
      success: true,
      message: `Feedback status updated to '${status}' successfully.`,
      data: feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error updating feedback status.",
    });
  }
};

// ─── @desc    Add admin response to feedback
// ─── @route   PATCH /api/admin/feedback/:id/respond
// ─── @access  Private/Admin
const respondToFeedback = async (req, res) => {
  try {
    const { adminResponse } = req.body;

    // First check if the feedback exists
    const exists = await Feedback.findById(req.params.id);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    // Update the feedback with admin's response and change status to Reviewed
    const feedback = await Feedback.findByIdAndUpdate(
      req.params.id,
      {
        adminResponse,
        status: "Reviewed", // Automatically mark as Reviewed when admin responds
      },
      { new: true, runValidators: true }
    ).populate("submittedBy", "name email");

    res.status(200).json({
      success: true,
      message: "Admin response added successfully.",
      data: feedback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error adding admin response.",
    });
  }
};

// ─── @desc    Delete any feedback (admin can delete inappropriate content)
// ─── @route   DELETE /api/admin/feedback/:id
// ─── @access  Private/Admin
const adminDeleteFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Feedback deleted by admin successfully.",
      data: null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error deleting feedback.",
    });
  }
};

// ─── @desc    Get feedback analytics and reports
// ─── @route   GET /api/admin/analytics
// ─── @access  Private/Admin
const getFeedbackAnalytics = async (req, res) => {
  try {
    // ── 1. Total feedback count ───────────────────────────────
    const totalFeedback = await Feedback.countDocuments();

    // ── 2. Average rating across all feedback ─────────────────
    // MongoDB aggregation pipeline to calculate average
    const avgRatingResult = await Feedback.aggregate([
      {
        $group: {
          _id: null,                              // Group all documents together
          averageRating: { $avg: "$rating" },     // Calculate average of rating field
        },
      },
    ]);
    const averageRating =
      avgRatingResult.length > 0
        ? parseFloat(avgRatingResult[0].averageRating.toFixed(2)) // Round to 2 decimal places
        : 0;

    // ── 3. Count by status ────────────────────────────────────
    const statusCounts = await Feedback.aggregate([
      {
        $group: {
          _id: "$status",       // Group by status field
          count: { $sum: 1 },   // Count documents in each group
        },
      },
    ]);

    // Convert array to a readable object: { Pending: 5, Reviewed: 3, Resolved: 2 }
    const statusBreakdown = {};
    statusCounts.forEach((item) => {
      statusBreakdown[item._id] = item.count;
    });

    // ── 4. Count by category ──────────────────────────────────
    const categoryCounts = await Feedback.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } }, // Sort by most feedback first
    ]);

    // Convert to readable object
    const categoryBreakdown = {};
    categoryCounts.forEach((item) => {
      categoryBreakdown[item._id] = item.count;
    });

    // ── 5. Rating distribution (how many 1-star, 2-star, etc.) ─
    const ratingCounts = await Feedback.aggregate([
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } }, // Sort by rating ascending
    ]);

    const ratingDistribution = {};
    ratingCounts.forEach((item) => {
      ratingDistribution[`${item._id} star`] = item.count;
    });

    // ── 6. Recent feedback (last 7 days) ──────────────────────
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentFeedbackCount = await Feedback.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // ── 7. Pending feedback count ─────────────────────────────
    const pendingCount = await Feedback.countDocuments({ status: "Pending" });
    const resolvedCount = await Feedback.countDocuments({ status: "Resolved" });

    // Send comprehensive analytics response
    res.status(200).json({
      success: true,
      message: "Analytics fetched successfully.",
      data: {
        overview: {
          totalFeedback,
          averageRating,
          pendingFeedback: pendingCount,
          resolvedFeedback: resolvedCount,
          recentFeedback: recentFeedbackCount, // Last 7 days
        },
        statusBreakdown,
        categoryBreakdown,
        ratingDistribution,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error fetching analytics.",
    });
  }
};

module.exports = {
  getAllFeedback,
  updateFeedbackStatus,
  respondToFeedback,
  adminDeleteFeedback,
  getFeedbackAnalytics,
};
