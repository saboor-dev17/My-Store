const express = require("express");
const { body, param } = require("express-validator");
const {
  createQuote,
  getQuoteById,
} = require("../../controllers/quoteController");
const validateMiddleware = require("../../middlewares/validateMiddleware");
const verifyCaptcha = require("../../middlewares/verify-captcha");

const router = express.Router();

// Validate input before creating a quote
router.post(
  "/",
  [
    body("userName").notEmpty().withMessage("User name is required"),
    body("phone").notEmpty().withMessage("Phone number is required"),
    body("email").isEmail().withMessage("Invalid email format"),
    body("address").notEmpty().withMessage("Address is required"),
    body("city").notEmpty().withMessage("City is required"),
    body("state").notEmpty().withMessage("State is required"),
    body("country").notEmpty().withMessage("Country is required"),
    body("products")
      .isArray({ min: 1 })
      .withMessage("At least one product is required"),
  ],
  verifyCaptcha,
  validateMiddleware,
  createQuote
);

// Validate quote ID before fetching a single quote
router.get(
  "/:id",
  param("id").isMongoId().withMessage("Invalid quote ID"),
  validateMiddleware,
  getQuoteById
);

module.exports = router;
