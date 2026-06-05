// ============================================================
// server.js - Entry point of the Feedback Tracker API
// ============================================================

// Load environment variables from .env file FIRST
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

// Import database connection
const connectDB = require("./config/db");

// Import route files
const authRoutes = require("./routes/authRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Import global error handler middleware
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

// ─── Connect to MongoDB ───────────────────────────────────────
connectDB();

// ─── Initialize Express App ───────────────────────────────────
const app = express();

// Trust the first proxy hop (needed on Render/Heroku so req.ip is the real client IP)
app.set("trust proxy", 1);

// ─── Security Middleware ──────────────────────────────────────
// Helmet sets various HTTP headers to secure the app
app.use(helmet());

// ─── CORS Middleware ──────────────────────────────────────────
// Allow cross-origin requests (needed for frontend integration)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*", // In production, set CLIENT_URL to your frontend domain
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Body Parser Middleware ───────────────────────────────────
// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ─── Logger Middleware ────────────────────────────────────────
// Morgan logs HTTP requests to the console (dev format in development)
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined")); // More detailed logs in production
}

// ─── Health Check Route ───────────────────────────────────────
// Simple route to verify the server is running
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Feedback Tracker API 🚀",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      feedback: "/api/feedback",
      admin: "/api/admin",
    },
  });
});

// ─── API Routes ───────────────────────────────────────────────
app.use("/api/auth", authRoutes);         // Authentication routes
app.use("/api/feedback", feedbackRoutes); // Feedback CRUD routes
app.use("/api/admin", adminRoutes);       // Admin management routes

// ─── 404 Handler ─────────────────────────────────────────────
// Catch requests to undefined routes
app.use(notFound);

// ─── Global Error Handler ─────────────────────────────────────
// Centralized error handling for the entire app
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
  console.log(`🔗 Health Check: http://localhost:${PORT}/\n`);
});

// ─── Handle Unhandled Promise Rejections ──────────────────────
// Catches any async errors that were not caught by try/catch blocks
// Gracefully shuts down the server instead of crashing silently
process.on("unhandledRejection", (err) => {
  console.error(`\n❌ Unhandled Rejection: ${err.message}`);
  console.error(err.stack);
  // Close server gracefully, then exit
  server.close(() => {
    process.exit(1);
  });
});

// ─── Handle Uncaught Exceptions ───────────────────────────────
process.on("uncaughtException", (err) => {
  console.error(`\n❌ Uncaught Exception: ${err.message}`);
  console.error(err.stack);
  process.exit(1);
});
