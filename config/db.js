// ============================================================
// config/db.js - MongoDB Atlas Connection Setup
// ============================================================

const mongoose = require("mongoose");

// connectDB is an async function that connects to MongoDB Atlas
const connectDB = async () => {
  try {
    // mongoose.connect() returns a promise, so we await it
    // Mongoose 7+ / 8+ no longer needs useNewUrlParser or useUnifiedTopology
    // Passing them causes deprecation warnings — connect with URI only
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // Log success message with the host name
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, log the error and exit the process
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1); // Exit with failure code
  }
};

module.exports = connectDB;
