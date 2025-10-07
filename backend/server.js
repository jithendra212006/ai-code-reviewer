require("dotenv").config(); 

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { clerkMiddleware } = require("@clerk/express");

const app = express();

app.use(express.json());
app.use(cors());

const sk = process.env.CLERK_SECRET_KEY || "EMPTY";
const pk = process.env.CLERK_PUBLISHABLE_KEY || "EMPTY";

console.log("\n--- SAFE KEY CHECK ---");
console.log("Secret Key Starts With:", sk.substring(0, 10));
console.log("Publishable Key Starts With:", pk.substring(0, 10));
console.log("----------------------\n");



const clerkWebhookRoutes = require("./routes/clerkWebhookRoutes");
app.use("/api/webhooks/clerk", clerkWebhookRoutes);


const reviewRoutes = require("./routes/reviewRoutes");
app.use("/api/review", clerkMiddleware(), reviewRoutes);

// Health check / public route
app.get("/", (req, res) => {
  res.send("CODEXA API is running...");
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB connection error:", err));

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
