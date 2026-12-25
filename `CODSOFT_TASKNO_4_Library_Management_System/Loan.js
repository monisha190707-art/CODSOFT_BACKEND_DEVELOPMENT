const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true, index: true },
  issuedAt: { type: Date, default: Date.now },
  dueAt: { type: Date, required: true },
  returnedAt: { type: Date, default: null },
  status: { type: String, enum: ["issued", "returned"], default: "issued" },
  lateDays: { type: Number, min: 0, default: 0 },
  lateFee: { type: Number, min: 0, default: 0 }
}, { timestamps: true });

loanSchema.index({ book: 1, member: 1, status: 1 });
module.exports = mongoose.model("Loan", loanSchema);
