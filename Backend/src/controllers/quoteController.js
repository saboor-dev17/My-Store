const Quote = require("../models/Quote.js");
const Product = require("../models/Product.js");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const sendEmail = require("../utils/sendEmail.js");

const getAdminDashboardStats = async (req, res) => {
  try {
    const totalQuotes = await Quote.countDocuments();
    const pendingQuotes = await Quote.countDocuments({ status: "Pending" });
    const respondedQuotes = await Quote.countDocuments({ status: "Responded" });
    const rejectedQuotes = await Quote.countDocuments({ status: "Rejected" });

    // Get today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const quotesReceivedToday = await Quote.countDocuments({
      createdAt: { $gte: startOfDay },
    });

    // Aggregate most requested products
    const mostRequestedProducts = await Quote.aggregate([
      { $unwind: "$products" },
      {
        $group: {
          _id: "$products.product",
          count: { $sum: "$products.quantity" },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 5 }, // Get top 5 requested products
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productDetails",
        },
      },
      { $unwind: "$productDetails" },
      {
        $project: {
          _id: 0,
          productId: "$productDetails._id",
          title: "$productDetails.title",
          count: 1,
          images: "$productDetails.images", // ✅ Include images
        },
      },
    ]);

    res.status(200).json({
      totalQuotes,
      rejectedQuotes,
      pendingQuotes,
      respondedQuotes,
      quotesReceivedToday,
      mostRequestedProducts,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create a new quote request
// Create or update a quote request
const createQuote = async (req, res) => {
  try {
    const {
      userName,
      phone,
      email,
      address,
      city,
      state,
      country,
      products,
      message,
    } = req.body;

    if (
      !userName ||
      !phone ||
      !email ||
      !address ||
      !city ||
      !state ||
      !country ||
      !products ||
      products.length === 0
    ) {
      return res.status(400).json({
        error: "All fields are required, including at least one product.",
      });
    }

    // Check if the user has an existing pending quote
    let existingQuote = await Quote.findOne({ email, status: "Pending" });

    if (existingQuote) {
      let changesDetected = false;

      const updatedProducts = existingQuote.products.map((existingProduct) => {
        const newProduct = products.find(
          (p) => p.product.toString() === existingProduct.product.toString()
        );

        if (newProduct) {
          if (existingProduct.quantity !== newProduct.quantity) {
            existingProduct.quantity = newProduct.quantity; // Update quantity
            changesDetected = true;
          }
          return existingProduct;
        }

        return existingProduct;
      });

      // Check for new products being added
      const newProducts = products.filter(
        (p) =>
          !existingQuote.products.some(
            (existingP) => existingP.product.toString() === p.product.toString()
          )
      );

      if (newProducts.length > 0) {
        updatedProducts.push(...newProducts);
        changesDetected = true;
      }

      if (!changesDetected) {
        return res.status(400).json({
          error:
            "No changes detected. Your quote already contains these products with the same quantities.",
        });
      }

      existingQuote.products = updatedProducts;
      await existingQuote.save();

      return res.status(200).json({
        message: "Quote updated successfully!",
        quote: existingQuote,
      });
    }

    // If no pending quote exists, create a new one
    const newQuote = new Quote({
      userName,
      phone,
      email,
      address,
      city,
      state,
      country,
      products,
      message,
    });

    await newQuote.save();

    res.status(201).json({
      message: "Quote request submitted successfully!",
      quote: newQuote,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all quotes with sorting and filtering
const getAllQuotes = async (req, res) => {
  try {
    const { status } = req.query; // Allow filtering by status
    const filter = status ? { status } : {};

    const quotes = await Quote.find(filter)
      .populate("products.product", "title description images")
      .sort({ createdAt: -1 }); // Show latest quotes first

    res.status(200).json(quotes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get a specific quote by ID
const getQuoteById = async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id)
      .populate("products.product", "title description images") // ✅ Populating product details
      .lean(); // Convert to plain object to manipulate the response if needed

    if (!quote) return res.status(404).json({ error: "Quote not found" });

    // Ensure `priceDetails` is included in the response
    quote.products = quote.products.map((p) => ({
      ...p,
      price:
        quote.priceDetails?.find(
          (pd) => pd.product.toString() === p.product._id.toString()
        )?.price || "", // ✅ Pre-fill price if available
    }));

    res.status(200).json(quote);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update quote status (Pending → Responded) and add admin response
const updateQuoteStatus = async (req, res) => {
  try {
    const { status, priceDetails, adminMessage, totalShipping } = req.body;

    if (!["Pending", "Responded", "Rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const quote = await Quote.findById(req.params.id);
    if (!quote) return res.status(404).json({ error: "Quote not found" });

    quote.status = status;

    if (Array.isArray(priceDetails)) {
      quote.priceDetails = priceDetails.map((p) => ({
        product: p.product,
        price: p.price,
        dateUpdated: p.dateUpdated || new Date(),
      }));
    }

    if (totalShipping !== undefined) {
      quote.totalShipping = totalShipping;
    }

    if (adminMessage) quote.adminMessage = adminMessage;

    await quote.save();

    // ✅ Send email if the status is updated to "Responded"
    if (status === "Responded") {
      console.log("Sending email to:", quote.email); // Debugging log
      const emailSubject = "Your Quote Request Has Been Responded To";
      const emailText = `Dear ${quote.userName},

      Your quote request has been responded to. Please check the details:

      Status: ${quote.status}
      Message from Admin: ${adminMessage || "No message provided"}
      
      Thank you for choosing us!

      Regards,
      Your Company`;

      const emailHtml = `<p>Dear ${quote.userName},</p>
      <p>Your quote request has been <strong>responded to</strong>.</p>
      <p><strong>Status:</strong> ${quote.status}</p>
      <p><strong>Message from Admin:</strong> ${
        adminMessage || "No message provided"
      }</p>
      <p>Thank you for choosing us!</p>
      <p>Regards,<br/>Your Company</p>`;

      await sendEmail(quote.email, emailSubject, emailText, emailHtml);
    }

    res
      .status(200)
      .json({ message: `Quote updated to '${quote.status}'`, quote });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Delete a quote
const deleteQuote = async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id);
    if (!quote) return res.status(404).json({ error: "Quote not found" });

    await quote.deleteOne();
    res.status(200).json({ message: "Quote deleted successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createQuote,
  getAllQuotes,
  getQuoteById,
  updateQuoteStatus,
  deleteQuote,
  getAdminDashboardStats,
};
