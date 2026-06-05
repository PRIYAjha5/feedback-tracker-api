// ============================================================
// controllers/authController.js - Authentication Controller
// ============================================================

const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// ─── @desc    Register a new user
// ─── @route   POST /api/auth/register
// ─── @access  Public (no authentication required)
const registerUser = async (req, res) => {
  try {
    // Destructure the required fields from the request body
    const { name, email, password, role } = req.body;

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Create a new user document
    // Note: Password hashing happens automatically in the User model's pre-save hook
    const user = await User.create({
      name,
      email,
      password,
      // Only allow 'admin' role if explicitly set (for demo purposes)
      // In production, you'd remove this and set all users as 'user'
      role: role === "admin" ? "admin" : "user",
    });

    // Generate a JWT token for the newly registered user
    const token = generateToken(user._id, user.role);

    // Send success response (201 = Created)
    res.status(201).json({
      success: true,
      message: "Account created successfully. Welcome!",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        token: token, // Send token so user is logged in immediately after registration
      },
    });
  } catch (error) {
    // Pass error to the global error handler
    res.status(500).json({
      success: false,
      message: error.message || "Server error during registration.",
    });
  }
};

// ─── @desc    Login user and get token
// ─── @route   POST /api/auth/login
// ─── @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    // We use .select("+password") because password has select: false in the schema
    // This explicitly includes the password field for this query only
    const user = await User.findOne({ email }).select("+password");

    // Check if user exists AND password matches
    // We use the comparePassword method defined in the User model
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Generate JWT token
    const token = generateToken(user._id, user.role);

    // Send success response
    res.status(200).json({
      success: true,
      message: "Login successful. Welcome back!",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: token,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error during login.",
    });
  }
};

// ─── @desc    Get current logged-in user's profile
// ─── @route   GET /api/auth/profile
// ─── @access  Private (requires valid JWT token)
const getUserProfile = async (req, res) => {
  try {
    // req.user is set by the protect middleware
    // The user is already fetched from DB in the middleware, so no extra DB call needed
    const user = req.user;

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully.",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error fetching profile.",
    });
  }
};

module.exports = { registerUser, loginUser, getUserProfile };
