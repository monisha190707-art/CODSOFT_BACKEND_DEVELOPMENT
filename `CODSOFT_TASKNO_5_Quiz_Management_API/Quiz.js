const mongoose = require("mongoose");
const optionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 300 },
  isCorrect: { type: Boolean, default: false }
});
const questionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 1000 },
  options: { type: [optionSchema], validate: v => v.length >= 2 },
  marks: { type: Number, default: 1, min: 0.5 },
  explanation: { type: String, maxlength: 1000 }
});
const quizSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: "", maxlength: 1000 },
  questions: { type: [questionSchema], default: [] },
  durationMinutes: { type: Number, default: 0, min: 0 },
  negativeMarking: { type: Number, default: 0, min: 0 },
  passPercentage: { type: Number, default: 40, min: 0, max: 100 },
  isPublished: { type: Boolean, default: false },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
module.exports = mongoose.model("Quiz", quizSchema);
