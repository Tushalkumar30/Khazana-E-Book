const crypto = require("crypto");
const express = require("express");
const Razorpay = require("razorpay");
const mongoose = require("mongoose");
const Book = require("../Models/BookModels");
const Order = require("../Models/OrderModels");
const requireAuth = require("../Middleware/requireAuth");
const { verifyCheckoutSignature, fulfillCapturedPayment, processWebhook } = require("../Services/paymentService");

const router = express.Router();

function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_SECRET) throw new Error("Razorpay credentials are not configured");
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_SECRET });
}
function serializeOrder(order) {
  return { internalOrderId: String(order._id), razorpayOrderId: order.razorpayOrderId || null, amount: order.amountPaise, currency: order.currency, status: order.status };
}

router.post("/orders", requireAuth, async (req, res) => {
  try {
    const { bookId } = req.body || {};
    const idempotencyKey = req.get("Idempotency-Key") || req.body?.idempotencyKey;
    if (!mongoose.isValidObjectId(bookId)) return res.status(400).json({ message: "A valid bookId is required" });
    if (typeof idempotencyKey !== "string" || idempotencyKey.trim().length < 8 || idempotencyKey.trim().length > 128) return res.status(400).json({ message: "A valid Idempotency-Key (8–128 characters) is required" });

    const userId = req.auth.sub, key = idempotencyKey.trim();
    let order = await Order.findOne({ userId, idempotencyKey: key });
    if (order) {
      if (String(order.bookId) !== String(bookId)) return res.status(409).json({ message: "Idempotency key was already used for a different book" });
      if (order.razorpayOrderId) return res.status(200).json({ ...serializeOrder(order), keyId: process.env.RAZORPAY_KEY_ID, reused: true });
      if (order.status === "FAILED") return res.status(409).json({ message: "Previous order creation failed. Generate a new idempotency key." });
      return res.status(202).json({ ...serializeOrder(order), message: "Order is being created. Retry with the same idempotency key." });
    }

    const book = await Book.findById(bookId).select("price name");
    if (!book) return res.status(404).json({ message: "Book not found" });
    const rupees = Number(book.price), amountPaise = Math.round(rupees * 100);
    if (!Number.isFinite(rupees) || rupees <= 0 || !Number.isSafeInteger(amountPaise) || Math.abs(amountPaise / 100 - rupees) > 0.000001) return res.status(422).json({ message: "Book has an invalid price. Contact support." });

    try { order = await Order.create({ userId, bookId, amountPaise, currency: "INR", idempotencyKey: key }); }
    catch (error) {
      if (error.code !== 11000) throw error;
      order = await Order.findOne({ userId, idempotencyKey: key });
      if (!order) throw error;
      if (String(order.bookId) !== String(bookId)) return res.status(409).json({ message: "Idempotency key was already used for a different book" });
      if (!order.razorpayOrderId) return res.status(202).json({ ...serializeOrder(order), message: "Order is being created. Retry with the same idempotency key." });
      return res.status(200).json({ ...serializeOrder(order), keyId: process.env.RAZORPAY_KEY_ID, reused: true });
    }

    try {
      const gatewayOrder = await getRazorpay().orders.create({ amount: amountPaise, currency: "INR", receipt: "khazana_" + String(order._id).slice(-18), notes: { internalOrderId: String(order._id), userId: String(userId), bookId: String(bookId) } });
      order.razorpayOrderId = gatewayOrder.id;
      order.razorpayReceipt = gatewayOrder.receipt;
      await order.save();
      return res.status(201).json({ ...serializeOrder(order), keyId: process.env.RAZORPAY_KEY_ID, reused: false });
    } catch (gatewayError) {
      await Order.updateOne({ _id: order._id, status: "PENDING" }, { $set: { status: "FAILED", failureReason: "Razorpay order creation failed" } });
      throw gatewayError;
    }
  } catch (error) {
    console.error("Order creation failed:", error.message);
    return res.status(500).json({ message: "Unable to create payment order" });
  }
});

router.post("/verify", requireAuth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!verifyCheckoutSignature({ orderId: razorpay_order_id, paymentId: razorpay_payment_id, signature: razorpay_signature })) return res.status(400).json({ success: false, message: "Invalid payment signature" });
    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id, userId: req.auth.sub });
    if (!order) return res.status(404).json({ success: false, message: "Order not found for this user" });
    const gatewayPayment = await getRazorpay().payments.fetch(razorpay_payment_id);
    if (gatewayPayment.order_id !== order.razorpayOrderId || gatewayPayment.amount !== order.amountPaise || gatewayPayment.currency !== order.currency) return res.status(400).json({ success: false, message: "Payment details do not match this order" });
    if (gatewayPayment.status !== "captured") return res.status(409).json({ success: false, message: "Payment is not captured yet", paymentStatus: gatewayPayment.status });
    const paidOrder = await fulfillCapturedPayment({ razorpayOrderId: gatewayPayment.order_id, razorpayPaymentId: gatewayPayment.id, amountPaise: gatewayPayment.amount, currency: gatewayPayment.currency });
    return res.status(200).json({ success: true, message: "Payment verified. Book access granted.", order: serializeOrder(paidOrder) });
  } catch (error) {
    console.error("Payment verification failed:", error.message);
    return res.status(500).json({ success: false, message: "Payment verification failed" });
  }
});

router.post("/webhook", async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET, signature = req.get("X-Razorpay-Signature"), rawBody = req.rawBody;
  if (!secret || !signature || !rawBody) return res.status(400).json({ message: "Webhook verification is not configured" });
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const actualBuffer = Buffer.from(signature, "hex"), expectedBuffer = Buffer.from(expected, "hex");
  if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) return res.status(400).json({ message: "Invalid webhook signature" });
  try {
    await processWebhook({ eventId: req.get("x-razorpay-event-id"), eventType: req.body?.event, payload: req.body?.payload, rawBody });
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Webhook processing failed:", error.message);
    return res.status(500).json({ message: "Webhook processing failed; retry is safe" });
  }
});
module.exports = router;
