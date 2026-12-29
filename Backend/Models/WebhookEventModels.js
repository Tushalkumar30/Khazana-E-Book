const mongoose = require("mongoose");

const webhookEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      trim: true,
    },
    eventType: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["RECEIVED", "PROCESSING", "PROCESSED", "FAILED"],
      default: "RECEIVED",
      required: true,
    },
    payloadHash: {
      type: String,
      required: true,
    },
    attempts: {
      type: Number,
      min: 0,
      default: 0,
    },
    lastError: {
      type: String,
      maxlength: 1000,
    },
    receivedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
    processedAt: Date,
  },
  { timestamps: true }
);

webhookEventSchema.index({ eventId: 1 }, { unique: true });
webhookEventSchema.index({ status: 1, receivedAt: 1 });

module.exports = mongoose.model("WebhookEvent", webhookEventSchema);
