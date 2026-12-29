const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("../Models/OrderModels");
const Payment = require("../Models/PaymentModels");
const Entitlement = require("../Models/EntitlementModels");
const WebhookEvent = require("../Models/WebhookEventModels");

function safeEqualHex(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || !/^[a-f0-9]+$/i.test(left) || !/^[a-f0-9]+$/i.test(right)) return false;
  const a = Buffer.from(left, "hex"), b = Buffer.from(right, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function verifyCheckoutSignature({ orderId, paymentId, signature }) {
  const secret = process.env.RAZORPAY_SECRET;
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(orderId + "|" + paymentId).digest("hex");
  return safeEqualHex(expected, signature);
}

async function fulfillCapturedPayment({ razorpayOrderId, razorpayPaymentId, amountPaise, currency = "INR" }) {
  if (!razorpayOrderId || !razorpayPaymentId) throw new Error("Payment identifiers are required");
  const session = await mongoose.startSession();
  let paidOrder;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({ razorpayOrderId }).session(session);
      if (!order) throw new Error("Internal order not found");
      if (Number(amountPaise) !== order.amountPaise || currency !== order.currency) {
        throw new Error("Captured payment amount or currency does not match the internal order");
      }
      if (["REFUNDED", "CANCELLED"].includes(order.status)) {
        throw new Error("Cannot fulfill a cancelled or refunded order");
      }

      const existingPayment = await Payment.findOne({ razorpayPaymentId }).session(session);
      if (existingPayment && String(existingPayment.internalOrderId) !== String(order._id)) {
        throw new Error("Razorpay payment is already associated with another internal order");
      }
      if (existingPayment && (existingPayment.amountPaise !== order.amountPaise || existingPayment.currency !== order.currency)) {
        throw new Error("Stored payment does not match this order");
      }

      await Payment.updateOne(
        { razorpayPaymentId },
        { $setOnInsert: {
          internalOrderId: order._id,
          razorpayOrderId,
          razorpayPaymentId,
          amountPaise: order.amountPaise,
          currency: order.currency,
          verifiedAt: new Date(),
          bookId: String(order.bookId),
          orderId: razorpayOrderId,
          paymentId: razorpayPaymentId,
          status: "captured",
        } },
        { upsert: true, session }
      );

      paidOrder = await Order.findOneAndUpdate(
        { _id: order._id, status: { $in: ["PENDING", "FAILED", "PAID"] } },
        { $set: { status: "PAID", paidAt: order.paidAt || new Date(), failureReason: null } },
        { new: true, session }
      );
      if (!paidOrder) throw new Error("Order state changed and cannot be marked as paid");

      await Entitlement.updateOne(
        { userId: order.userId, bookId: order.bookId },
        { $set: { orderId: order._id, status: "ACTIVE", grantedAt: new Date(), revokedAt: null } },
        { upsert: true, runValidators: true, session }
      );
    });
    return paidOrder;
  } finally {
    await session.endSession();
  }
}

async function processWebhook({ eventId, eventType, payload, rawBody }) {
  if (!eventId) throw new Error("Missing Razorpay event ID");
  const payloadHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  let event;
  try {
    event = await WebhookEvent.create({ eventId, eventType, payloadHash, status: "RECEIVED" });
  } catch (error) {
    if (error.code !== 11000) throw error;
    const existing = await WebhookEvent.findOne({ eventId });
    if (existing?.status === "PROCESSED") return { duplicate: true };
    if (existing && existing.payloadHash !== payloadHash) throw new Error("Webhook event ID payload mismatch");
    event = existing;
  }

  // A process may crash after claiming an event. Allow a safe reclaim after a bounded lease.
  const staleProcessingBefore = new Date(Date.now() - 5 * 60 * 1000);
  const claimed = await WebhookEvent.findOneAndUpdate(
    {
      _id: event._id,
      $or: [
        { status: { $in: ["RECEIVED", "FAILED"] } },
        { status: "PROCESSING", updatedAt: { $lt: staleProcessingBefore } },
      ],
    },
    { $set: { status: "PROCESSING", lastError: null }, $inc: { attempts: 1 } },
    { new: true }
  );
  if (!claimed) return { duplicate: true };

  try {
    if (eventType === "payment.captured" || eventType === "order.paid") {
      const payment = payload?.payment?.entity;
      if (!payment) throw new Error("Webhook does not contain a payment entity");
      await fulfillCapturedPayment({
        razorpayOrderId: payment.order_id,
        razorpayPaymentId: payment.id,
        amountPaise: payment.amount,
        currency: payment.currency,
      });
    } else if (eventType === "payment.failed") {
      const payment = payload?.payment?.entity;
      if (payment?.order_id) {
        await Order.updateOne(
          { razorpayOrderId: payment.order_id, status: "PENDING" },
          { $set: { status: "FAILED", failureReason: String(payment.error_description || "Payment failed").slice(0, 500) } }
        );
      }
    }
    await WebhookEvent.updateOne({ _id: event._id }, { $set: { status: "PROCESSED", processedAt: new Date() } });
    return { duplicate: false };
  } catch (error) {
    await WebhookEvent.updateOne(
      { _id: event._id },
      { $set: { status: "FAILED", lastError: String(error.message).slice(0, 1000) } }
    );
    throw error;
  }
}

module.exports = { verifyCheckoutSignature, fulfillCapturedPayment, processWebhook };
