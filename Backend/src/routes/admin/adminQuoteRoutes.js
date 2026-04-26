const express = require("express");
const { body } = require("express-validator");
const {
  getAllQuotes,
  getQuoteById,
  updateQuoteStatus,
  deleteQuote,
  getAdminDashboardStats,
} = require("../../controllers/quoteController");
const validateMiddleware = require("../../middlewares/validateMiddleware");
// const isAdmin = require("../../middlewares/authMiddleware"); // Protect admin routes

const router = express.Router();

// Validation rules for updating quote status
const validateQuoteUpdate = [
  body("status")
    .isIn(["Pending", "Responded", "Rejected"])
    .withMessage("Invalid status value"),
  body("priceDetails")
    .optional()
    .isArray()
    .withMessage("priceDetails must be an array"),
  body("priceDetails.*.product")
    .notEmpty()
    .withMessage("Each price detail must include a product ID"),
  body("priceDetails.*.price")
    .isFloat({ gt: 0 })
    .withMessage("Price must be a positive number"),
  body("adminMessage")
    .optional()
    .isString()
    .withMessage("adminMessage must be a string"),
];

// router.use(isAdmin); // Apply admin authentication

router.get("/dashboard-stats", getAdminDashboardStats);

router.get("/", getAllQuotes); // Admin can view all quotes
router.get("/:id", getQuoteById); // Admin can view a specific quote

// Apply validation before updating a quote
router.put("/:id", validateQuoteUpdate, validateMiddleware, updateQuoteStatus);

router.delete("/:id", deleteQuote); // Admin can delete a quote

module.exports = router;
