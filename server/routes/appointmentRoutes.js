const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const multer = require("multer");
const path = require("path");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_SIZE_MB = 5;

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, and PDF files are allowed"));
    }
  },
});

// Book appointment
router.post(
  "/book",
  authMiddleware,
  upload.single("document"),
  async (req, res, next) => {
    try {
      const { doctorId, date, time, location } = req.body;

      if (!doctorId || !date || !time || !location) {
        return res.status(400).json({
          success: false,
          message: "Doctor, date, time, and location are required",
        });
      }

      const doctor = await Doctor.findOne({
        _id: doctorId,
        status: "approved",
      });
      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor not found or not approved",
        });
      }

      const today = new Date().toISOString().slice(0, 10);
      if (date < today) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Appointment date cannot be in the past",
          });
      }

      const existing = await Appointment.findOne({
        userId: req.user.id,
        doctorId,
        date,
        time,
        status: { $nin: ["rejected", "cancelled"] },
      });
      if (existing) {
        return res.status(400).json({
          success: false,
          message:
            "You already have a booking with this doctor at that date and time",
        });
      }

      const appointment = await Appointment.create({
        userId: req.user.id,
        doctorId,
        date,
        time,
        location,
        document: req.file ? req.file.filename : null,
      });

      // Notify the doctor of the new booking
      const patient = await User.findById(req.user.id);
      await User.findByIdAndUpdate(doctor.userId, {
        $push: {
          notifications: {
            message: `New appointment request from ${patient.name} on ${date} at ${time}.`,
            read: false,
            createdAt: new Date(),
          },
        },
      });

      res
        .status(201)
        .json({ success: true, message: "Appointment booked", appointment });
    } catch (err) {
      next(err);
    }
  },
);

// Get appointments for a user
router.get("/user/:userId", authMiddleware, async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      userId: req.params.userId,
    }).populate({
      path: "doctorId",
      populate: { path: "userId", select: "name" },
    });
    res.status(200).json({ success: true, appointments });
  } catch (err) {
    next(err);
  }
});

// Get appointments for a doctor
router.get("/doctor/:doctorId", authMiddleware, async (req, res, next) => {
  try {
    const appointments = await Appointment.find({
      doctorId: req.params.doctorId,
    }).populate("userId", "name email phone _id");
    res.status(200).json({ success: true, appointments });
  } catch (err) {
    next(err);
  }
});

// Approve or reject appointment (doctor only) + notify patient
router.put("/status/:appointmentId", authMiddleware, async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status value" });
    }

    const appointment = await Appointment.findById(req.params.appointmentId);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    const doctor = await Doctor.findOne({ userId: req.user.id });
    if (!doctor || appointment.doctorId.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this appointment",
      });
    }

    appointment.status = status;
    await appointment.save();

    // Notify the patient
    const doctorUser = await User.findById(req.user.id);
    const notifMessage =
      status === "approved"
        ? `Your appointment on ${appointment.date} at ${appointment.time} has been approved by Dr. ${doctorUser.name}.`
        : `Your appointment on ${appointment.date} at ${appointment.time} was rejected by Dr. ${doctorUser.name}.`;

    await User.findByIdAndUpdate(appointment.userId, {
      $push: {
        notifications: {
          message: notifMessage,
          read: false,
          createdAt: new Date(),
        },
      },
    });

    res
      .status(200)
      .json({ success: true, message: `Appointment ${status}`, appointment });
  } catch (err) {
    next(err);
  }
});

// Cancel appointment (patient or doctor) + notify the other party
router.put("/cancel/:appointmentId", authMiddleware, async (req, res, next) => {
  try {
    const { cancelReason } = req.body;

    const appointment = await Appointment.findById(req.params.appointmentId);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    if (appointment.status !== "pending" && appointment.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be cancelled",
      });
    }

    const isPatient = appointment.userId.toString() === req.user.id;
    const doctor = await Doctor.findOne({ userId: req.user.id });
    const isDoctor =
      doctor && appointment.doctorId.toString() === doctor._id.toString();

    if (!isPatient && !isDoctor) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to cancel this appointment",
      });
    }

    appointment.status = "cancelled";
    appointment.cancelReason = cancelReason || "";
    appointment.cancelledBy = isDoctor ? "doctor" : "patient";
    await appointment.save();

    const reasonText = cancelReason ? ` Reason: "${cancelReason}"` : "";

    if (isPatient) {
      // Notify the doctor
      const doctorDoc = await Doctor.findById(appointment.doctorId);
      const patient = await User.findById(req.user.id);
      await User.findByIdAndUpdate(doctorDoc.userId, {
        $push: {
          notifications: {
            message: `${patient.name} cancelled their appointment on ${appointment.date} at ${appointment.time}.${reasonText}`,
            read: false,
            createdAt: new Date(),
          },
        },
      });
    } else {
      // Notify the patient
      const doctorUser = await User.findById(req.user.id);
      await User.findByIdAndUpdate(appointment.userId, {
        $push: {
          notifications: {
            message: `Dr. ${doctorUser.name} cancelled your appointment on ${appointment.date} at ${appointment.time}.${reasonText}`,
            read: false,
            createdAt: new Date(),
          },
        },
      });
    }

    res
      .status(200)
      .json({ success: true, message: "Appointment cancelled", appointment });
  } catch (err) {
    next(err);
  }
});

// Handle multer errors
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: `File too large. Max size is ${MAX_SIZE_MB}MB`,
    });
  }
  if (err && err.message === "Only JPG, PNG, and PDF files are allowed") {
    return res.status(400).json({ success: false, message: err.message });
  }
  next(err);
});

module.exports = router;
