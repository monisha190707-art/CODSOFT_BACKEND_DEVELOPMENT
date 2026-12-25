const mongoose = require("mongoose");
const resultSchema = new mongoose.Schema({
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  answers: [{ questionId: mongoose.Schema.Types.ObjectId, optionId: mongoose.Schema.Types.ObjectId }],
  score: { type: Number, required: true },
  correct: Number, incorrect: Number, unanswered: Number,
  totalMarks: Number, percentage: Number, passed: Boolean,
  startedAt: Date, submittedAt: { type: Date, default: Date.now },
  durationSeconds: Number
}, { timestamps: true });
resultSchema.index({ quiz: 1, user: 1, submittedAt: -1 });
resultSchema.index({ quiz: 1, score: -1, submittedAt: 1 });
module.exports = mongoose.model("QuizResult", resultSchema);
