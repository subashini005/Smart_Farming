const { Otp } = require("./db");

function insertOtp({ userId, otp }) {
  return Otp.findOneAndUpdate(
    { userId },
    {
      $set: { otp: String(otp), validatedAt: 0, createdAt: new Date() },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  ).exec();
}

function getOtpByUserId(userId) {
  return Otp.findOne({ userId }).exec();
}

function markOtpVerified(userId) {
  return Otp.findOneAndUpdate(
    { userId, validatedAt: 0 },
    { $set: { validatedAt: 1 } },
    { new: true, runValidators: true }
  ).exec();
}

function markOtpExpired(userId) {
  return Otp.findOneAndUpdate(
    { userId, validatedAt: 0 },
    { $set: { validatedAt: 2 } },
    { new: true, runValidators: true }
  ).exec();
}

function expireOtpsBefore(createdAt) {
  return Otp.updateMany(
    { validatedAt: 0, createdAt: { $lte: createdAt } },
    { $set: { validatedAt: 2 } }
  ).exec();
}

module.exports = {
  expireOtpsBefore,
  getOtpByUserId,
  insertOtp,
  markOtpExpired,
  markOtpVerified,
};
