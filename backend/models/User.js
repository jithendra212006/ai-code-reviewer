// models/User.js

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    clerkId: { type: String, required: true, unique: true }, // Clerk User ID
    name: { type: String },
    email: { type: String, required: true, unique: true },
    // We no longer need the password field
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);