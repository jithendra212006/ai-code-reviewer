// models/Review.js
const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    language: { type: String, required: true },
    code: { type: String, required: true },

    // result stores the parsed AI output (if parse failed, result will include _rawResponse)
    result: {
      qualityRating: String,
      suggestions: mongoose.Schema.Types.Mixed,
      codeExplanation: mongoose.Schema.Types.Mixed,
      potentialBugs: mongoose.Schema.Types.Mixed,
      syntaxErrors: mongoose.Schema.Types.Mixed,
      fixes: mongoose.Schema.Types.Mixed,
      timeComplexity: String,
      // optional fields the controller may add:
      _rawResponse: String,
      _parseError: String,
    },

    // keep the original raw AI text as well (helpful for debugging)
    rawResponse: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Review", reviewSchema);
