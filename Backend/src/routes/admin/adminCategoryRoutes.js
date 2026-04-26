const express = require("express");
const { body } = require("express-validator");
const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../../controllers/categoryController");
const validateMiddleware = require("../../middlewares/validateMiddleware");
// const isAdmin = require("../../middlewares/authMiddleware");  // Protect admin routes

const router = express.Router();

// Validation rules for category creation & update
const validateCategory = [
  body("name").notEmpty().withMessage("Category name is required"),
];

// router.use(isAdmin); // Apply admin authentication

router.get("/", getCategories);
router.get("/:id", getCategoryById);

// Apply validation before category creation
router.post("/", validateCategory, validateMiddleware, createCategory);

// Apply validation before category update
router.put("/:id", updateCategory);

router.delete("/:id", deleteCategory);

module.exports = router;
