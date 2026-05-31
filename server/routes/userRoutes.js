const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const User = require("../models/User");

// Get a single user by ID (for doctor viewing patient profiles)
router.get("/:userId", authMiddleware, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

// Get user notifications
router.get("/notifications/:userId", authMiddleware, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    res.status(200).json({ success: true, notifications: user.notifications });
  } catch (err) {
    next(err);
  }
});

// Mark all notifications as read
router.put(
  "/notifications/read/:userId",
  authMiddleware,
  async (req, res, next) => {
    try {
      await User.updateOne(
        { _id: req.params.userId },
        { $set: { "notifications.$[].read": true } },
      );
      res
        .status(200)
        .json({ success: true, message: "All notifications marked as read" });
    } catch (err) {
      next(err);
    }
  },
);

// Update user profile
router.put("/update/:userId", authMiddleware, async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { name, phone },
      { new: true },
    ).select("-password");
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
