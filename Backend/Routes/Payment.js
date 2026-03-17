// require("dotenv").config();
// const express = require("express");
// const Razorpay = require("razorpay");
// const crypto = require("crypto");
// const Payment = require("../Models/PaymentModel");

// const router = express.Router();

// const razorpay = new Razorpay({
//   key_id: process.env.RAZORPAY_KEY_ID,
//   key_secret: process.env.RAZORPAY_SECRET
// });


// // CREATE ORDER
// router.post("/orders", async (req, res) => {
//   try {

//     const { amount, bookId } = req.body;

//     const options = {
//       amount: amount * 100,
//       currency: "INR",
//       receipt: `receipt_${Date.now()}`
//     };

//     const order = await razorpay.orders.create(options);

//     res.json(order);

//   } catch (err) {

//     console.error(err);
//     res.status(500).send("Order creation failed");

//   }
// });


// // VERIFY PAYMENT
// router.post("/verify", async (req, res) => {

//   try {

//     const {
//       razorpay_order_id,
//       razorpay_payment_id,
//       razorpay_signature,
//       bookId,
//       amount,
//       email
//     } = req.body;

//     const body = razorpay_order_id + "|" + razorpay_payment_id;

//     const expectedSignature = crypto
//       .createHmac("sha256", process.env.RAZORPAY_SECRET)
//       .update(body)
//       .digest("hex");

//     if (expectedSignature === razorpay_signature) {

//       await Payment.create({
//         bookId,
//         orderId: razorpay_order_id,
//         paymentId: razorpay_payment_id,
//         signature: razorpay_signature,
//         amount,
//         userEmail: email
//       });

//       return res.json({
//         success: true,
//         message: "Payment verified"
//       });

//     } else {

//       return res.status(400).json({
//         success: false,
//         message: "Invalid signature"
//       });

//     }

//   } catch (err) {

//     console.error(err);
//     res.status(500).send("Verification failed");

//   }

// });

// module.exports = router;