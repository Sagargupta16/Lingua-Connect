const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true },
    otp: { type: String, required: true },
    // Times this code was checked; see takeOtp() in authController.
    attempts: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  },
);

const Otp = mongoose.model("Otp", otpSchema);

module.exports = Otp;
