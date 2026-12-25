const mongoose = require("mongoose");

const authorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  biography: { type: String, trim: true, maxlength: 2000, default: "" },
  nationality: { type: String, trim: true, maxlength: 80, default: "" }
}, { timestamps: true });

authorSchema.index({ name: "text" });
module.exports = mongoose.model("Author", authorSchema);
