const mongoose = require("mongoose");

const entitlementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "REVOKED"],
      default: "ACTIVE",
      required: true,
    },
    grantedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    revokedAt: Date,
  },
  { timestamps: true }
);

// One user owns at most one active-or-revoked entitlement record per book.
// Re-purchases should reactivate/update this record rather than create duplicates.
entitlementSchema.index({ userId: 1, bookId: 1 }, { unique: true });
entitlementSchema.index({ orderId: 1 }, { unique: true });

module.exports = mongoose.model("Entitlement", entitlementSchema);
