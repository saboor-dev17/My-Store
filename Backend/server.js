const express = require("express");
const dotenv = require("dotenv");
const passport = require("passport");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const connectDB = require("./src/config/db.js");

// Load environment variables FIRST
dotenv.config();

// Connect to MongoDB

const app = express();

// Middleware
app.use(express.json()); // Parse JSON request body
app.use(cors({ origin: "*" })); // Enable CORS
app.use(morgan("dev")); // Log requests
app.use(passport.initialize());

// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// User Routes
app.use("/api/products", require("./src/routes/user/productRoutes"));
app.use("/api/categories", require("./src/routes/user/categoryRoutes"));
app.use("/api/quotes", require("./src/routes/user/quoteRoutes"));

// Admin Routes
app.use("/admin", require("./src/routes/admin/adminRoutes"));
app.use(
  "/api/admin/products",
  require("./src/routes/admin/adminProductRoutes")
);
app.use(
  "/api/admin/categories",
  require("./src/routes/admin/adminCategoryRoutes")
);
app.use("/api/admin/quotes", require("./src/routes/admin/adminQuoteRoutes"));

// Default route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Invalid routes handler (404)
app.all("*", (req, res) => {
  res.status(404).json({ error: "API route not found" });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error(`❌ Error: ${err.message}`);
  res.status(err.statusCode || 500).json({
    error: err.message || "Internal Server Error",
  });
});

// Start the server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () =>
    console.log(
      `🚀 Server running on port ${PORT} in ${
        process.env.NODE_ENV || "development"
      } mode`
    )
  );
});
