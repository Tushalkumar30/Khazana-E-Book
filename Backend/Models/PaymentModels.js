const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    // New canonical references. Optional to keep existing legacy payment documents readable.
    internalOrderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
    razorpayOrderId: {
      type: String,
      trim: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
    },
    amountPaise: {
      type: Number,
      min: 1,
      validate: {
        validator: (value) => value == null || Number.isSafeInteger(value),
        message: "amountPaise must be a safe integer",
      },
    },
    currency: {
      type: String,
      enum: ["INR"],
      default: "INR",
    },
    verifiedAt: Date,

    // Legacy fields retained so existing records and older application code do not break.
    bookId: String,
    orderId: String,
    paymentId: String,
    signature: String,
    amount: Number,
    userEmail: String,
    status: {
      type: String,
      enum: ["success", "completed", "authorized", "captured", "failed", "refunded"],
      default: "success",
    },
  },
  { timestamps: true }
);

paymentSchema.index({ razorpayPaymentId: 1 }, { unique: true, sparse: true });
paymentSchema.index({ internalOrderId: 1 });

module.exports = mongoose.model("Payment", paymentSchema);
