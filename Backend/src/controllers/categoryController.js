const Category = require("../models/Category");
const Product = require("../models/Product");

// @desc    Create a new category
// @route   POST /api/categories
const createCategory = async (req, res) => {
  try {
    console.log("🔹 Incoming category data:", req.body); // Log the received data

    const { name, parentCategory } = req.body;

    if (!name) {
      console.error("❌ Missing category name");
      return res.status(400).json({ message: "Category name is required" });
    }

    // Check if category name already exists
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      console.error("❌ Category already exists:", existingCategory);
      return res.status(400).json({ message: "Category already exists" });
    }

    // If a parent category is provided, check if it exists
    if (parentCategory) {
      console.log("🔎 Checking parent category:", parentCategory);
      const parent = await Category.findById(parentCategory).catch((err) => {
        console.error("❌ Invalid parent category ID:", err);
        return null;
      });

      if (!parent) {
        return res.status(400).json({ message: "Invalid parent category" });
      }
    }

    // Create new category
    const category = new Category({
      name,
      parentCategory: parentCategory || null,
    });

    await category.save();
    console.log("✅ Category created successfully:", category);
    res.status(201).json(category);
  } catch (error) {
    console.error("❌ Full error in createCategory:", error);
    res
      .status(500)
      .json({ message: "Error creating category", error: error.message });
  }
};

// @desc    Get all categories
// @route   GET /api/categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().populate("parentCategory", "name");
    res.status(200).json(categories);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching categories", error: error.message });
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
const updateCategory = async (req, res) => {
  try {
    const { name, parentCategory } = req.body;

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    // Check if new name already exists (excluding current category)
    const existingCategory = await Category.findOne({
      name,
      _id: { $ne: req.params.id },
    });
    if (existingCategory) {
      return res.status(400).json({ message: "Category name already exists" });
    }

    // Allow setting parentCategory to null explicitly
    category.name = name || category.name;
    category.parentCategory = parentCategory === "" ? null : parentCategory;

    await category.save();
    res.status(200).json(category);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating category", error: error.message });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id

// @desc    Delete a category
// @route   DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    // 🔹 Check if the category has products
    const productsInCategory = await Product.exists({ category: category._id });
    if (productsInCategory) {
      return res
        .status(400)
        .json({ message: "Cannot delete category with existing products" });
    }

    // 🔹 Check if the category has subcategories
    const subcategoriesExist = await Category.exists({
      parentCategory: category._id,
    });
    if (subcategoriesExist) {
      return res.status(400).json({
        message: "Cannot delete category with existing subcategories",
      });
    }

    // If no products or subcategories, proceed with deletion
    await category.deleteOne();
    res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    res
      .status(500)
      .json({ message: "Error deleting category", error: error.message });
  }
};

// @desc    Get a category by ID
// @route   GET /api/categories/:id
const getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).populate(
      "parentCategory",
      "name"
    );

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.status(200).json(category);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching category", error: error.message });
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
