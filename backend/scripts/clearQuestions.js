require("dotenv").config();
const mongoose = require("mongoose");
const Question = require("../models/Question");

(async () => {
  try {
    const MONGODB_URI =
      process.env.MONGODB_URI ||
      process.env.MONGO_URI ||
      process.env.DATABASE_URL;

    if (!MONGODB_URI) {
      throw new Error("❌ MONGODB_URI is not set in your .env file");
    }

    console.log("🔄 Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Delete all questions
    const result = await Question.deleteMany({});
    console.log(`🗑️  Deleted ${result.deletedCount} questions from database`);

    console.log("✅ All questions removed successfully!");
  } catch (error) {
    console.error("❌ Error removing questions:", error);
  } finally {
    await mongoose.disconnect();
    console.log("📤 Disconnected from MongoDB");
  }
})();
