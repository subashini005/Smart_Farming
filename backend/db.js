const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const userSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, default: uuidv4 },
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    validatedAt: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "users" }
);

const otpSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    otp: { type: String, required: true },
    validatedAt: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "otps" }
);

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Otp = mongoose.models.Otp || mongoose.model("Otp", otpSchema);

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing required MONGODB_URI environment variable");
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  await Promise.all([User.init(), Otp.init()]);
  console.log("Connected to MongoDB");
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function getUserByEmail(email) {
  return User.findOne({ email: normalizeEmail(email) }).exec();
}

function getUserById(userId) {
  return User.findOne({ userId }).exec();
}

function insertUser({ username, email, password }) {
  return User.create({ username, email: normalizeEmail(email), password });
}

function markUserVerified(userId) {
  return User.findOneAndUpdate(
    { userId },
    { $set: { validatedAt: 1 } },
    { new: true, runValidators: true }
  ).exec();
}

function updateUserById(userId, updates) {
  return User.findOneAndUpdate(
    { userId },
    { $set: updates },
    { new: true, runValidators: true }
  ).exec();
}

module.exports = {
  Otp,
  connectDB,
  getUserByEmail,
  getUserById,
  insertUser,
  markUserVerified,
  updateUserById,
};
