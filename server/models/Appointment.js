const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  doctorId:     { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
  date:         { type: String, required: true },
  time:         { type: String, required: true },
  location:     { type: String, required: true },
  document:     { type: String },
  status:       { type: String, enum: ["pending", "approved", "rejected", "cancelled"], default: "pending" },
  cancelReason: { type: String, default: "" },
  cancelledBy:  { type: String, enum: ["patient", "doctor", ""], default: "" },
}, { timestamps: true });

module.exports = mongoose.model("Appointment", appointmentSchema);
