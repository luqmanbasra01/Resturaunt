import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
});

const menuSectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  bannerImg: { type: String, required: true },
  items: [menuItemSchema],
});

const MenuSection =
  mongoose.models.MenuSection || mongoose.model("MenuSection", menuSectionSchema);

export default MenuSection;
