const express = require("express");
const { param } = require("express-validator");
const {
  getCategories,
  getCategoryById,
} = require("../../controllers/categoryController");
const validateMiddleware = require("../../middlewares/validateMiddleware");

const router = express.Router();

router.get("/", getCategories); // Customers can view all categories

// Validate category ID before fetching a single category
router.get(
  "/:id",
  param("id").isMongoId().withMessage("Invalid category ID"),
  validateMiddleware,
  getCategoryById
);

module.exports = router;
