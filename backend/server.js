require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectDB } = require("./db");
const startOtpExpiryJob = require("./otpExpiry");
const { signup, verifyOtp, login, forgotPassword, resetPassword } = require("./controllers/controls");

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.json({
    service: "smart-farming-node",
    status: "ok",
    message: "Node backend is running"
  });
});

app.get("/health", (req, res) => {
  res.json({
    service: "smart-farming-node",
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.post("/signup", signup);
app.post("/verify-otp", verifyOtp);
app.post("/login", login);
app.post("/forgot-password", forgotPassword);
app.post("/reset-password", resetPassword);

const PORT = process.env.PORT || 5000;

(async function start() {
  try {
    await connectDB();
    startOtpExpiryJob();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
})();