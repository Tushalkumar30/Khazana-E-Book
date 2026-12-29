const express = require("express");
const Entitlement = require("../Models/EntitlementModels");
const requireAuth = require("../Middleware/requireAuth");
const router = express.Router();

router.get("/my-books", requireAuth, async (req, res) => {
  try {
    const entitlements = await Entitlement.find({ userId: req.auth.sub, status: "ACTIVE" })
      .populate("bookId", "name title price category image description")
      .sort({ grantedAt: -1 });
    return res.status(200).json(entitlements.filter((item) => item.bookId));
  } catch (error) {
    console.error("Entitlement lookup failed:", error.message);
    return res.status(500).json({ message: "Unable to fetch purchased books" });
  }
});

module.exports = router;
