import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    unitPrice: { type: Number, required: true, min: 0.01 },
    quantity: { type: Number, required: true, min: 1, max: 99 },
    subtotal: { type: Number, required: true, min: 0.01 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customer: {
      firstName: { type: String, required: true, trim: true, maxlength: 50 },
      lastName: { type: String, trim: true, maxlength: 50, default: "" },
      email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
      phone: { type: String, required: true, trim: true, maxlength: 30 },
    },
    address: {
      house: { type: String, required: true, trim: true, maxlength: 100 },
      street: { type: String, required: true, trim: true, maxlength: 150 },
      area: { type: String, required: true, trim: true, maxlength: 100 },
      city: { type: String, required: true, trim: true, maxlength: 100 },
    },
    items: { type: [orderItemSchema], required: true, validate: (items) => items.length > 0 },
    total: { type: Number, required: true, min: 0.01 },
    paymentMethod: {
      type: String,
      enum: ["cash_on_delivery", "card_on_delivery"],
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "preparing", "completed", "cancelled"],
      required: true,
      default: "pending",
    },
  },
  { timestamps: true },
);

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;
