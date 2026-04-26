const express = require("express");
const multer = require("multer");
const { body } = require("express-validator");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  deleteProductImage,
} = require("../../controllers/productController");
const validateMiddleware = require("../../middlewares/validateMiddleware");

const router = express.Router();

// Configure Multer (only for handling file data, not storing locally)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Validation rules for creating and updating a product
const validateProduct = [
  body("title").notEmpty().withMessage("Product title is required"),
  body("category").notEmpty().withMessage("Category ID is required"),
];

router.get("/", getProducts);
router.get("/:id", getProductById);

// Apply `upload.array("images", 5)` before validation
router.post(
  "/",
  upload.array("images", 5),
  validateProduct,
  validateMiddleware,
  createProduct
);

router.put("/:id", upload.array("images", 5), updateProduct);
router.delete("/:id/images", deleteProductImage);
router.delete("/:id", deleteProduct);

module.exports = router;
