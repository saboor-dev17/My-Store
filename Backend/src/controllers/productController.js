const Product = require("../models/Product");
const path = require("path");
const Category = require("../models/Category");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// @desc    Get all products under a parent category (including subcategories)
// @route   GET /api/products/parent/:id
// @access  Public
const getProductsByParentCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the parent category
    const parentCategory = await Category.findById(id);
    if (!parentCategory) {
      return res.status(404).json({ message: "Parent category not found" });
    }

    // Find subcategories under this parent
    const subcategories = await Category.find({ parentCategory: id });

    // Fetch all products in these subcategories
    const allProducts = await Product.find({
      category: { $in: subcategories.map((sub) => sub._id) },
    });

    res.json({
      parentCategoryId: id,
      parentCategoryName: parentCategory.name,
      subcategories: subcategories, // Send subcategories
      products: allProducts, // Send all products initially
    });
  } catch (error) {
    console.error("Error fetching products by parent category:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const deleteProductImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { imageUrl } = req.body;

    console.log("Deleting image:", imageUrl);

    // Find the product
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Filter out the image to be deleted
    product.images = product.images.filter((img) => img !== imageUrl);
    await product.save();

    // Remove image from Cloudinary
    const publicId = imageUrl.split("/").pop().split(".")[0];
    await cloudinary.uploader.destroy(publicId);
    console.log("Image deleted from Cloudinary:", publicId);

    res.status(200).json({ message: "Image deleted successfully" });
  } catch (error) {
    console.error("Error deleting image:", error);
    res.status(500).json({ message: "Error deleting image", error });
  }
};

// @desc    Create a new product
const createProduct = async (req, res) => {
  try {
    console.log("Received request:", req.body); // Debugging
    console.log("Files received:", req.files); // Debugging

    const { title, description, trending, category } = req.body;

    if (!title || !category) {
      return res
        .status(400)
        .json({ message: "Title and Category are required" });
    }

    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one image is required" });
    }

    // Upload images to Cloudinary
    const imagePaths = await Promise.all(
      req.files.map(async (file) => {
        return new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            { resource_type: "image" },
            (error, result) => {
              if (error) {
                console.error("Cloudinary upload error:", error);
                reject(new Error("Cloudinary upload failed"));
              } else {
                resolve(result.secure_url);
              }
            }
          );
          uploadStream.end(file.buffer);
        });
      })
    );

    console.log("Uploaded images:", imagePaths); // Debugging

    const product = new Product({
      title,
      description,
      images: imagePaths,
      trending,
      category,
    });

    await product.save();
    res.status(201).json(product);
  } catch (error) {
    console.error("Error creating product:", error); // Debugging
    res
      .status(500)
      .json({ message: "Error creating product", error: error.message });
  }
};

// @desc    Update a product
const updateProduct = async (req, res) => {
  try {
    const { title, description, category, trending, existingImages } = req.body;

    // Convert category to ObjectId if provided
    const categoryId = category ? new mongoose.Types.ObjectId(category) : null;

    // Upload new images to Cloudinary if provided
    let newImages = [];
    if (req.files && req.files.length > 0) {
      newImages = await Promise.all(
        req.files.map(async (file) => {
          return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
              { resource_type: "image" },
              (error, result) => {
                if (error) {
                  console.error("Cloudinary upload error:", error);
                  reject(new Error("Cloudinary upload failed"));
                } else {
                  resolve(result.secure_url);
                }
              }
            );
            uploadStream.end(file.buffer);
          });
        })
      );
    }

    // Ensure existing images are properly handled
    const parsedExistingImages = existingImages
      ? JSON.parse(existingImages)
      : [];
    const updatedImages = [...parsedExistingImages, ...newImages];

    // Update product in DB
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        category: categoryId,
        trending,
        images: updatedImages.length > 0 ? updatedImages : parsedExistingImages, // Preserve existing images if none added
      },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(updatedProduct);
  } catch (error) {
    console.error("Error updating product:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

// @desc    Get all products by subcategory (no parent categories)
const getProductsByCategory = async (req, res) => {
  try {
    // Fetch all parent categories (main categories with no parent)
    const parentCategories = await Category.find({ parentCategory: null });

    // Fetch all subcategories and group them under their respective parents
    const categoryData = await Promise.all(
      parentCategories.map(async (parent) => {
        // Find subcategories under this parent
        const subcategories = await Category.find({
          parentCategory: parent._id,
        });

        // Fetch products for each subcategory
        const subcategoryProducts = await Promise.all(
          subcategories.map(async (subcategory) => {
            const products = await Product.find({ category: subcategory._id });

            return {
              _id: subcategory._id,
              name: subcategory.name,
              products,
            };
          })
        );

        return {
          _id: parent._id,
          name: parent.name,
          subcategories: subcategoryProducts,
        };
      })
    );

    res.json(categoryData);
  } catch (error) {
    console.error("Error fetching products by category:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// @desc    Get all products for a specific subcategory
const getProductsBySubcategoryId = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if subcategory exists
    const subcategory = await Category.findById(id);
    if (!subcategory) {
      return res.status(404).json({ message: "Subcategory not found" });
    }

    // Fetch products under this subcategory
    const products = await Product.find({ category: id });

    res.json({ subcategoryName: subcategory.name, products });
  } catch (error) {
    console.error("Error fetching products by subcategory ID:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// @desc    Get all products (or filter by trending)
const getProducts = async (req, res) => {
  try {
    let filter = {};

    if (req.query.trending) {
      filter.trending = req.query.trending === "true";
    }

    const products = await Product.find(filter).populate("category", "name");
    res.status(200).json(products);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching products", error: error.message });
  }
};

// @desc    Get a product by ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "category",
      "name"
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(product);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching product", error: error.message });
  }
};

// @desc    Delete a product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting product", error: error.message });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getProductsByParentCategory,
  getProductsBySubcategoryId,
  deleteProductImage,
};
