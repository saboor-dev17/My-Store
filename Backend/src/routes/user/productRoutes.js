const express = require("express");
const { param } = require("express-validator");
const {
  getProducts,
  getProductById,
  getProductsByCategory,
  getProductsBySubcategoryId,
  getProductsByParentCategory,
} = require("../../controllers/productController");
const validateMiddleware = require("../../middlewares/validateMiddleware");

const router = express.Router();

// Route to get all products (with optional trending filter)
router.get("/", getProducts);

// Route to get all products grouped by subcategory
router.get("/by-category", getProductsByCategory);

// Route to get products by a specific subcategory ID
/*router.get(
  "/by-subcategory/:id",
  param("id").isMongoId().withMessage("Invalid subcategory ID"),
  validateMiddleware,
  getProductsBySubcategoryId
);*/
router.get("/subcategory/:id", getProductsBySubcategoryId);

router.get("/parent/:id", getProductsByParentCategory);

// Route to get a single product by ID (with validation)
router.get(
  "/:id",
  param("id").isMongoId().withMessage("Invalid product ID"),
  validateMiddleware,
  getProductById
);

module.exports = router;
