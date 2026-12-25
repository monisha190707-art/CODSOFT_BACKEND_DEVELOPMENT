const Quiz = require("../models/Quiz");
const QuizResult = require("../models/QuizResult");
const asyncHandler = require("../utils/asyncHandler");
const { calculateScore } = require("../utils/score");

exports.submitAttempt = asyncHandler(async (req,res) => {
  const { answers, startedAt } = req.body;
  if (!Array.isArray(answers)) return res.status(400).json({success:false,message:"answers must be an array"});
  const quiz = await Quiz.findById(req.params.quizId);
  if (!quiz || !quiz.isPublished) return res.status(404).json({success:false,message:"Published quiz not found"});
  if (!quiz.questions.length) return res.status(400).json({success:false,message:"Quiz has no questions"});
  const validQuestionIds = new Set(quiz.questions.map(q=>String(q._id)));
  const seen = new Set();
  for (const answer of answers) {
    if (!answer.questionId || !answer.optionId || !validQuestionIds.has(String(answer.questionId)) || seen.has(String(answer.questionId)))
      return res.status(400).json({success:false,message:"Answer contains an invalid or duplicate question"});
    const question = quiz.questions.id(answer.questionId);
    if (!question.options.id(answer.optionId)) return res.status(400).json({success:false,message:"Selected option does not belong to the question"});
    seen.add(String(answer.questionId));
  }
  const started = startedAt ? new Date(startedAt) : new Date();
  if (Number.isNaN(started.getTime()) || started > new Date()) return res.status(400).json({success:false,message:"Invalid startedAt"});
  const now = new Date(), durationSeconds = Math.max(0,Math.floor((now-started)/1000));
  if (quiz.durationMinutes > 0 && durationSeconds > quiz.durationMinutes*60 + 15)
    return res.status(400).json({success:false,message:"Quiz time limit exceeded"});
  const totals = calculateScore(quiz.questions,answers,quiz.negativeMarking);
  const totalMarks = quiz.questions.reduce((sum,q)=>sum+q.marks,0);
  const percentage = totalMarks ? Math.round((totals.score/totalMarks)*10000)/100 : 0;
  const result = await QuizResult.create({quiz:quiz._id,user:req.user._id,answers, ...totals,totalMarks,percentage,passed:percentage>=quiz.passPercentage,startedAt:started,submittedAt:now,durationSeconds});
  res.status(201).json({success:true,message:"Quiz submitted successfully",result});
});
exports.myHistory = asyncHandler(async (req,res) => {
  const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(50,Math.max(1,Number(req.query.limit)||10));
  const [items,total]=await Promise.all([QuizResult.find({user:req.user._id}).populate("quiz","title").sort({submittedAt:-1}).skip((page-1)*limit).limit(limit),QuizResult.countDocuments({user:req.user._id})]);
  res.json({success:true,items,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
});
exports.resultById = asyncHandler(async (req,res) => {
  const result=await QuizResult.findById(req.params.resultId).populate("quiz","title").populate("user","name");
  if(!result) return res.status(404).json({success:false,message:"Result not found"});
  if(req.user.role!=="admin" && String(result.user._id)!==String(req.user._id)) return res.status(403).json({success:false,message:"Not allowed to view this result"});
  res.json({success:true,result});
});
