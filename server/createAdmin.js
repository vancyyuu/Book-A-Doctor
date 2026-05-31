const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const createAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email: "admin@medibook.com" });
  if (existing) {
    console.log("Admin already exists!");
    process.exit();
  }
  const hashed = await bcrypt.hash("admin123", 10);
  await User.create({
    name: "Admin",
    email: "admin@medibook.com",
    password: hashed,
    role: "admin",
  });
  console.log(
    "✅ Admin created! Email: admin@medibook.com | Password: admin123",
  );
  process.exit();
};

createAdmin();
