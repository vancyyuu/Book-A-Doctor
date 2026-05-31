const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  message:   { type: String, required: true },
  read:      { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  email:         { type: String, required: true, unique: true },
  password:      { type: String, required: true },
  phone:         { type: String },
  role:          { type: String, enum: ["patient", "doctor", "admin"], default: "patient" },
  notifications: { type: [notificationSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
