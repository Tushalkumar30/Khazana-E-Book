const crypto = require("crypto");
const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay"); // Capitalized for the class
const Payment = require("../Models/PaymentModels");

const razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET,
});

router.post("/orders", async (req, res) => {
    console.log("Order Request Body:", req.body);
    try {
        const { amount, bookId } = req.body; 
        if (!amount) {
            return res.status(400).json({ error: "Amount is required" });
        }
        const options = {
            amount: Number(amount * 100), // Amount in paise
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpayInstance.orders.create(options);

        res.status(200).json(order);
    } catch (err) {
        console.error("Order Error:", err);
        res.status(500).json({ error: "Order creation failed" });
    }
});

router.post("/verify", async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, bookId } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_SECRET)
            .update(body.toString())
            .digest("hex");

        if (expectedSignature === razorpay_signature) {
            // --- SAVE TO DATABASE START ---
            await Payment.create({
                orderId: razorpay_order_id,
                paymentId: razorpay_payment_id,
                signature: razorpay_signature,
                amount: amount,
                bookId: bookId,
                status: "completed"
            });
            // --- SAVE TO DATABASE END ---

            return res.json({ success: true, message: "Payment verified & saved" });
        } else {
            return res.status(400).json({ success: false, message: "Invalid signature" });
        }
    } catch (error) {
        console.error("Verification Error:", error);
        res.status(500).json({ error: "Verification failed" });
    }
});

module.exports = router;