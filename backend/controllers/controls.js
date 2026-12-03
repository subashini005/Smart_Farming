const { randomInt } = require("crypto");
const bcrypt = require("bcryptjs");
const {
  getUserByEmail,
  getUserById,
  insertUser,
  markUserVerified,
  updateUserById,
} = require("../db");
const transporter = require("../mail");
const {
  getOtpByUserId,
  insertOtp,
  markOtpExpired,
  markOtpVerified,
} = require("../otpDB");

const OTP_LIFETIME_MS = 5 * 60 * 1000;

function generateOTP() {
  return String(randomInt(100000, 1000000));
}

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function isOtpExpired(record) {
  return Date.now() - record.createdAt.getTime() >= OTP_LIFETIME_MS;
}

async function expireIfNeeded(record) {
  if (record.validatedAt === 0 && isOtpExpired(record)) {
    await markOtpExpired(record.userId);
    return true;
  }
  return record.validatedAt === 2;
}

exports.signup = async (req, res) => {
  try {
    const { username, email: submittedEmail, password } = req.body;
    const email = normalizeEmail(submittedEmail);
    if (typeof username !== "string" || !username.trim() || !email || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existingUser = await getUserByEmail(email);
    if (existingUser?.validatedAt === 1) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const user = existingUser || await insertUser({
      username: username.trim(),
      email,
      password: await bcrypt.hash(password, 10),
    });

    const otp = generateOTP();
    await insertOtp({ userId: user.userId, otp });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Verify your email",
      text: `Your OTP is ${otp}. It is valid for 5 minutes. Thank you for signing up.`,
    });
    return res.status(201).json({ message: "OTP sent to email successfully.", userId: user.userId });
  } catch (err) {
    console.error(err);
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }
    return res.status(500).json({ message: "Server error" });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) {
      return res.status(400).json({ message: "User ID & OTP required" });
    }

    const user = await getUserById(userId);
    if (!user) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const record = await getOtpByUserId(userId);
    if (!record) {
      return res.status(400).json({ message: "OTP not found" });
    }
    if (await expireIfNeeded(record)) {
      return res.status(400).json({ message: "OTP expired" });
    }
    if (record.validatedAt === 1) {
      return res.status(400).json({ message: "OTP already verified" });
    }

    const submittedOtp = String(otp).trim();
    if (!/^\d{6}$/.test(submittedOtp) || record.otp !== submittedOtp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const verifiedOtp = await markOtpVerified(userId);
    if (!verifiedOtp) {
      return res.status(400).json({ message: "OTP already used" });
    }
    await markUserVerified(userId);
    return res.status(200).json({ message: "Email verified successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email: submittedEmail, password } = req.body;
    const email = normalizeEmail(submittedEmail);
    if (!email || typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ message: "Invalid email" });
    }
    if (user.validatedAt !== 1) {
      return res.status(403).json({ message: "Please verify your email first" });
    }
    if (!(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid password" });
    }
    return res.status(200).json({ message: "Login successful", username: user.username });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    if (!email) {
      return res.status(400).json({ message: "Email required" });
    }

    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existingOtp = await getOtpByUserId(user.userId);
    if (existingOtp && existingOtp.validatedAt === 0 && !(await expireIfNeeded(existingOtp))) {
      return res.status(400).json({
        message: "OTP already sent. Please verify existing OTP.",
        userId: user.userId,
      });
    }

    const otp = generateOTP();
    await insertOtp({ userId: user.userId, otp });
    await updateUserById(user.userId, { validatedAt: 0 });
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset OTP",
      text: `Your password reset OTP is ${otp}. It is valid for 5 minutes.`,
    });
    return res.status(200).json({ message: "Reset OTP sent to email", userId: user.userId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { userId, otp, newPassword } = req.body;
    if (!userId || !otp || typeof newPassword !== "string" || !newPassword) {
      return res.status(400).json({ message: "User ID, OTP & new password required" });
    }

    const user = await getUserById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const record = await getOtpByUserId(userId);
    if (!record) {
      return res.status(400).json({ message: "OTP not found" });
    }
    if (await expireIfNeeded(record)) {
      return res.status(400).json({ message: "OTP expired" });
    }
    if (record.validatedAt === 1) {
      return res.status(400).json({ message: "OTP already used" });
    }
    if (record.otp !== String(otp).trim()) {
      return res.status(400).json({ message: "Incorrect OTP" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await updateUserById(userId, { password: hashedPassword, validatedAt: 1 });
    await markOtpVerified(userId);
    return res.status(200).json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};
