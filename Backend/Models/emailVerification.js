import mongoose from "mongoose";

const emailVerificationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
      unique: true,
    },
    passwordHash: { type: String, required: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, required: true, default: 0, min: 0, max: 5 },
    expiresAt: { type: Date, required: true, expires: 0 },
    lastSentAt: { type: Date, required: true },
  },
  { timestamps: true },
);

const EmailVerification =
  mongoose.models.EmailVerification ||
  mongoose.model("EmailVerification", emailVerificationSchema);

export default EmailVerification;
