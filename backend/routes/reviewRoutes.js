// routes/reviewRoutes.js

const express = require("express");
const { requireAuth } = require('@clerk/express'); // ✅ CHANGED: Import from the new package

const {
  reviewCode,
  getHistory,
  deleteReview,
  clearAllHistory,
} = require("../controllers/reviewController");

const router = express.Router();

// ✅ CHANGED: Used the simpler `requireAuth()` function
router.post("/", requireAuth(), reviewCode);
router.get("/history", requireAuth(), getHistory);
router.delete("/:id", requireAuth(), deleteReview);
router.delete("/clear/all", requireAuth(), clearAllHistory);

module.exports = router;