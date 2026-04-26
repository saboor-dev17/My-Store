const mongoose = require("mongoose");

const QuoteSchema = new mongoose.Schema(
  {
    userName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: { type: Number, required: true },
      },
    ],
    message: { type: String },
    status: {
      type: String,
      enum: ["Pending", "Responded", "Rejected"],
      default: "Pending",
    },
    priceDetails: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        price: { type: Number },
        dateUpdated: { type: Date, default: Date.now },
      },
    ],
    totalShipping: { type: Number, default: 0 }, // ✅ Added totalShipping field
    adminMessage: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quote", QuoteSchema);
