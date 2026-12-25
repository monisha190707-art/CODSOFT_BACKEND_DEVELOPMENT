const Quiz = require("../models/Quiz");
const asyncHandler = require("../utils/asyncHandler");
const safeQuiz = (quiz) => {
  const q = quiz.toObject ? quiz.toObject() : quiz;
  q.questions = (q.questions || []).map(item => ({ ...item, options:(item.options || []).map(o => ({ _id:o._id, text:o.text })) }));
  return q;
};
exports.createQuiz = asyncHandler(async (req,res) => {
  const quiz = await Quiz.create({ ...req.body, createdBy:req.user._id });
  res.status(201).json({ success:true, quiz:safeQuiz(quiz) });
});
exports.listQuizzes = asyncHandler(async (req,res) => {
  const page = Math.max(1, Number(req.query.page) || 1), limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const filter = req.user.role === "admin" ? {} : { isPublished:true };
  const [items,total] = await Promise.all([Quiz.find(filter).select("title description durationMinutes passPercentage isPublished createdAt").sort({createdAt:-1}).skip((page-1)*limit).limit(limit), Quiz.countDocuments(filter)]);
  res.json({ success:true, items, pagination:{ page, limit, total, pages:Math.ceil(total/limit) } });
});
exports.getQuiz = asyncHandler(async (req,res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({success:false,message:"Quiz not found"});
  if (!quiz.isPublished && req.user.role !== "admin") return res.status(404).json({success:false,message:"Quiz not found"});
  res.json({success:true,quiz:safeQuiz(quiz)});
});
exports.updateQuiz = asyncHandler(async (req,res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({success:false,message:"Quiz not found"});
  Object.assign(quiz, req.body);
  await quiz.save();
  res.json({success:true,quiz:safeQuiz(quiz)});
});
exports.deleteQuiz = asyncHandler(async (req,res) => {
  const quiz = await Quiz.findByIdAndDelete(req.params.id);
  if (!quiz) return res.status(404).json({success:false,message:"Quiz not found"});
  res.json({success:true,message:"Quiz deleted"});
});
exports.addQuestion = asyncHandler(async (req,res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({success:false,message:"Quiz not found"});
  if (!req.body.text || !Array.isArray(req.body.options) || req.body.options.length < 2 || req.body.options.filter(o=>o.isCorrect).length !== 1)
    return res.status(400).json({success:false,message:"Question needs text, at least two options and exactly one correct option"});
  quiz.questions.push(req.body); await quiz.save();
  res.status(201).json({success:true,quiz:safeQuiz(quiz)});
});
exports.updateQuestion = asyncHandler(async (req,res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({success:false,message:"Quiz not found"});
  const q = quiz.questions.id(req.params.questionId);
  if (!q) return res.status(404).json({success:false,message:"Question not found"});
  Object.assign(q,req.body);
  if (q.options.filter(o=>o.isCorrect).length !== 1) return res.status(400).json({success:false,message:"Exactly one option must be correct"});
  await quiz.save(); res.json({success:true,quiz:safeQuiz(quiz)});
});
exports.deleteQuestion = asyncHandler(async (req,res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({success:false,message:"Quiz not found"});
  const q = quiz.questions.id(req.params.questionId);
  if (!q) return res.status(404).json({success:false,message:"Question not found"});
  q.deleteOne(); await quiz.save(); res.json({success:true,message:"Question deleted"});
});
exports.randomQuiz = asyncHandler(async (req,res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz || (!quiz.isPublished && req.user.role !== "admin")) return res.status(404).json({success:false,message:"Quiz not found"});
  const count = Math.max(1,Math.min(Number(req.query.count)||quiz.questions.length,quiz.questions.length));
  const questions = [...quiz.questions].sort(()=>Math.random()-.5).slice(0,count).map(q=>({ _id:q._id,text:q.text,marks:q.marks,options:q.options.map(o=>({_id:o._id,text:o.text})) }));
  res.json({success:true,quiz:{_id:quiz._id,title:quiz.title,durationMinutes:quiz.durationMinutes,negativeMarking:quiz.negativeMarking,questions}});
});
