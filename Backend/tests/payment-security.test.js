const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");

process.env.RAZORPAY_SECRET = "test_razorpay_secret_for_unit_tests";
const { verifyCheckoutSignature } = require("../Services/paymentService");
const { signToken, verifyToken } = require("../Utils/authToken");

process.env.JWT_SECRET = "test_jwt_secret_that_is_long_enough_for_hmac_sha256";

test("checkout signature accepts a valid Razorpay HMAC", () => {
  const orderId = "order_test123";
  const paymentId = "pay_test123";
  const signature = crypto.createHmac("sha256", process.env.RAZORPAY_SECRET).update(orderId + "|" + paymentId).digest("hex");
  assert.equal(verifyCheckoutSignature({ orderId, paymentId, signature }), true);
});

test("checkout signature rejects tampered and malformed values", () => {
  const signature = crypto.createHmac("sha256", process.env.RAZORPAY_SECRET).update("order_a|pay_a").digest("hex");
  assert.equal(verifyCheckoutSignature({ orderId: "order_b", paymentId: "pay_a", signature }), false);
  assert.equal(verifyCheckoutSignature({ orderId: "order_a", paymentId: "pay_a", signature: "not-hex" }), false);
  assert.equal(verifyCheckoutSignature({ orderId: "order_a", paymentId: "pay_a" }), false);
});

test("JWT round trip returns the user subject", () => {
  const token = signToken({ _id: "507f1f77bcf86cd799439011", email: "buyer@example.com" });
  const payload = verifyToken(token);
  assert.equal(payload.sub, "507f1f77bcf86cd799439011");
  assert.equal(payload.email, "buyer@example.com");
});

test("JWT rejects tampering", () => {
  const token = signToken({ _id: "507f1f77bcf86cd799439011", email: "buyer@example.com" });
  const tampered = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
  assert.throws(() => verifyToken(tampered), /Invalid token/);
});
