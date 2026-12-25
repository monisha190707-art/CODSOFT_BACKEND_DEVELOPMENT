const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  isbn: { type: String, required: true, unique: true, trim: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "Author", required: true },
  category: { type: String, trim: true, maxlength: 80, default: "General" },
  publishedYear: { type: Number, min: 1000, max: 2100 },
  totalCopies: { type: Number, required: true, min: 1, default: 1 },
  availableCopies: { type: Number, required: true, min: 0, default: 1 }
}, { timestamps: true });

bookSchema.index({ title: "text", isbn: "text", category: "text" });
module.exports = mongoose.model("Book", bookSchema);
