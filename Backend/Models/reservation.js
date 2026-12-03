import mongoose from "mongoose";

const reservationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    time: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    guests: { type: Number, required: true, min: 1, max: 10 },
    seating: {
      type: String,
      enum: ["Indoor", "Outdoor", "Family area"],
      required: true,
    },
    specialRequest: { type: String, trim: true, maxlength: 1000, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "cancelled"],
      required: true,
      default: "pending",
    },
  },
  { timestamps: true },
);

const Reservation =
  mongoose.models.Reservation || mongoose.model("Reservation", reservationSchema);

export default Reservation;
