const test = require("node:test");
const assert = require("node:assert/strict");

const Order = require("../Models/OrderModels");
const Payment = require("../Models/PaymentModels");
const Entitlement = require("../Models/EntitlementModels");
const WebhookEvent = require("../Models/WebhookEventModels");

function findIndex(schema, predicate) {
  return schema.indexes().find(([keys, options]) => predicate(keys, options));
}

test("Order requires ownership, book, integer paise amount and idempotency key", () => {
  const order = new Order({ amountPaise: 0.5 });
  const error = order.validateSync();

  assert.ok(error);
  assert.ok(error.errors.userId);
  assert.ok(error.errors.bookId);
  assert.ok(error.errors.amountPaise);
  assert.ok(error.errors.idempotencyKey);
});

test("Order declares a user-scoped unique idempotency index", () => {
  const index = findIndex(
    Order.schema,
    (keys, options) =>
      keys.userId === 1 && keys.idempotencyKey === 1 && options.unique === true
  );

  assert.ok(index, "Expected unique { userId, idempotencyKey } index");
});

test("Order declares a unique sparse Razorpay order index", () => {
  const index = findIndex(
    Order.schema,
    (keys, options) =>
      keys.razorpayOrderId === 1 &&
      options.unique === true &&
      options.sparse === true
  );

  assert.ok(index, "Expected unique sparse razorpayOrderId index");
});

test("Payment declares a unique sparse Razorpay payment ID index", () => {
  const index = findIndex(
    Payment.schema,
    (keys, options) =>
      keys.razorpayPaymentId === 1 &&
      options.unique === true &&
      options.sparse === true
  );

  assert.ok(index, "Expected unique sparse razorpayPaymentId index");
});

test("Entitlement declares one record per user and book", () => {
  const index = findIndex(
    Entitlement.schema,
    (keys, options) =>
      keys.userId === 1 && keys.bookId === 1 && options.unique === true
  );

  assert.ok(index, "Expected unique { userId, bookId } index");
});

test("WebhookEvent requires an event ID and makes it unique", () => {
  const event = new WebhookEvent({ eventType: "payment.captured", payloadHash: "abc" });
  const error = event.validateSync();

  assert.ok(error);
  assert.ok(error.errors.eventId);

  const index = findIndex(
    WebhookEvent.schema,
    (keys, options) => keys.eventId === 1 && options.unique === true
  );

  assert.ok(index, "Expected unique eventId index");
});
