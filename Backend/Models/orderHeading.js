import mongoose from "mongoose";

const orderHeadingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: "order" },
  title: { type: String, required: true, trim: true, maxlength: 80, default: "Order" },
});

const OrderHeading =
  mongoose.models.OrderHeading || mongoose.model("OrderHeading", orderHeadingSchema);

export default OrderHeading;
