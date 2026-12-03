const cron = require("node-cron");
const { expireOtpsBefore } = require("./otpDB");

function startOtpExpiryJob() {
  return cron.schedule("*/1 * * * *", async () => {
    try {
      await expireOtpsBefore(new Date(Date.now() - 5 * 60 * 1000));
    } catch (err) {
      console.error("Failed to expire OTP records:", err);
    }
  });
}

module.exports = startOtpExpiryJob;
