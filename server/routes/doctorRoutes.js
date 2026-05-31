const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const requireRole = require("../middleware/requireRole");

// Get ALL doctors (for admin)
router.get("/all", authMiddleware, async (req, res, next) => {
  try {
    const doctors = await Doctor.find().populate("userId", "name email phone");
    res.status(200).json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
});

// Get all approved doctors (supports ?specialization= filter)
router.get("/approved", async (req, res, next) => {
  try {
    const filter = { status: "approved" };
    if (req.query.specialization) {
      filter.specialization = {
        $regex: req.query.specialization,
        $options: "i",
      };
    }
    const doctors = await Doctor.find(filter).populate(
      "userId",
      "name email phone",
    );
    res.status(200).json({ success: true, doctors });
  } catch (err) {
    next(err);
  }
});

// Get doctor profile by logged-in user — MUST be before /:doctorId
router.get("/my-profile", authMiddleware, async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor)
      return res
        .status(404)
        .json({ success: false, message: "Doctor profile not found" });
    res.status(200).json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
});

// Apply as a doctor
router.post("/apply", authMiddleware, async (req, res, next) => {
  try {
    const existing = await Doctor.findOne({ userId: req.user.id });
    if (existing)
      return res
        .status(400)
        .json({ success: false, message: "Application already submitted" });

    const doctor = await Doctor.create({ userId: req.user.id, ...req.body });
    res
      .status(201)
      .json({ success: true, message: "Application submitted", doctor });
  } catch (err) {
    next(err);
  }
});

// Admin: approve or reject doctor + notify the user
router.put(
  "/status/:doctorId",
  authMiddleware,
  requireRole("admin"),
  async (req, res, next) => {
    try {
      const { status } = req.body;
      const doctor = await Doctor.findByIdAndUpdate(
        req.params.doctorId,
        { status },
        { new: true },
      );

      if (status === "approved") {
        await User.findByIdAndUpdate(doctor.userId, {
          role: "doctor",
          $push: {
            notifications: {
              message:
                "Your doctor application has been approved! You can now manage appointments.",
              read: false,
              createdAt: new Date(),
            },
          },
        });
      } else if (status === "rejected") {
        await User.findByIdAndUpdate(doctor.userId, {
          role: "patient",
          $push: {
            notifications: {
              message:
                "Your doctor application was not approved. Please contact support for more information.",
              read: false,
              createdAt: new Date(),
            },
          },
        });
      }

      res
        .status(200)
        .json({ success: true, message: `Doctor ${status}`, doctor });
    } catch (err) {
      next(err);
    }
  },
);

// Get a single doctor's public profile by doctor _id — MUST be last
router.get("/:doctorId", async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.doctorId).populate(
      "userId",
      "name email phone",
    );
    if (!doctor || doctor.status !== "approved") {
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found" });
    }
    res.status(200).json({ success: true, doctor });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
