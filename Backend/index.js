require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:8001,http://localhost:5173").split(",").map((value) => value.trim()).filter(Boolean);
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error("Origin not allowed by CORS"));
}, credentials: true }));
app.use(express.json({
  verify: (req, res, buffer) => {
    if (req.originalUrl === "/api/payment/webhook") req.rawBody = Buffer.from(buffer);
  },
}));

const bookRoute = require("./Routes/BookRoute");
const userRoute = require("./Routes/UserRoute");
const paymentRoute = require("./Routes/PaymentRoutes");
const solverRoute = require("./Routes/Solver");
const entitlementRoute = require("./Routes/EntitlementRoutes");
const Order = require("./Models/OrderModels");
const Payment = require("./Models/PaymentModels");
const Entitlement = require("./Models/EntitlementModels");
const WebhookEvent = require("./Models/WebhookEventModels");

app.use("/book", bookRoute);
app.use("/user", userRoute);
app.use("/api/payment", paymentRoute);
app.use("/api/ai", solverRoute);
app.use("/api/entitlements", entitlementRoute);

app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

const PORT = process.env.PORT || 3001;
async function start() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Order.init(), Payment.init(), Entitlement.init(), WebhookEvent.init()]);
  console.log("Connected to MongoDB; payment indexes are ready");
  app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
}
if (require.main === module) {
  start().catch((error) => {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  });
}
module.exports = app;
