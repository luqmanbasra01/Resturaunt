import mongoose from "mongoose";

export const menuCategoryKeys = [
  "beef-burger",
  "chicken-burger",
  "wrap",
  "hot-dog",
  "fries",
  "appetizers",
  "loaded-fries",
];

const menuItemSchema = new mongoose.Schema(
  {
    categoryKey: { type: String, enum: menuCategoryKeys, required: true },
    name: {
      type: String,
      trim: true,
      maxlength: 80,
      required() {
        return !this.isHidden;
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: 180,
      required() {
        return !this.isHidden;
      },
    },
    price: {
      type: Number,
      min: 0.01,
      max: 100000000,
      required() {
        return !this.isHidden;
      },
    },
    image: {
      type: String,
      required() {
        return !this.isHidden;
      },
    },
    legacyKey: { type: String, maxlength: 120 },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

menuItemSchema.index(
  { categoryKey: 1, legacyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { legacyKey: { $type: "string" } },
  },
);

const MenuItem = mongoose.models.MenuItem || mongoose.model("MenuItem", menuItemSchema);

export default MenuItem;
