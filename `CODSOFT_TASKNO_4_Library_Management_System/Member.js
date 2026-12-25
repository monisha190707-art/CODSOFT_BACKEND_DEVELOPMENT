const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true, maxlength: 25, default: "" },
  membershipNumber: { type: String, required: true, unique: true, trim: true },
  active: { type: Boolean, default: true }
}, { timestamps: true });

memberSchema.index({ name: "text", email: "text", membershipNumber: "text" });
module.exports = mongoose.model("Member", memberSchema);
