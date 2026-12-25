const QuizResult = require("../models/QuizResult");
const asyncHandler = require("../utils/asyncHandler");
exports.leaderboard = asyncHandler(async (req,res) => {
  const limit=Math.min(100,Math.max(1,Number(req.query.limit)||10));
  const match={}; if(req.query.quizId) match.quiz=require("mongoose").Types.ObjectId.createFromHexString(req.query.quizId);
  const rows=await QuizResult.aggregate([
    {$match:match},{$group:{_id:"$user",attempts:{$sum:1},bestScore:{$max:"$score"},averagePercentage:{$avg:"$percentage"}}},
    {$sort:{bestScore:-1,averagePercentage:-1}},{$limit:limit},
    {$lookup:{from:"users",localField:"_id",foreignField:"_id",as:"user"}},{$unwind:"$user"},
    {$project:{_id:0,userId:"$user._id",name:"$user.name",attempts:1,bestScore:1,averagePercentage:{$round:["$averagePercentage",2]}}}
  ]);
  res.json({success:true,leaderboard:rows});
});
exports.performance = asyncHandler(async (req,res) => {
  const userId=req.params.userId || String(req.user._id);
  if(req.user.role!=="admin" && userId!==String(req.user._id)) return res.status(403).json({success:false,message:"Not allowed"});
  const [summary,history]=await Promise.all([
    QuizResult.aggregate([{$match:{user:require("mongoose").Types.ObjectId.createFromHexString(userId)}},{$group:{_id:null,attempts:{$sum:1},averagePercentage:{$avg:"$percentage"},bestPercentage:{$max:"$percentage"},passed:{$sum:{$cond:["$passed",1,0]}}}}]),
    QuizResult.find({user:userId}).populate("quiz","title").sort({submittedAt:-1}).limit(20).select("quiz score percentage passed submittedAt")
  ]);
  res.json({success:true,summary:summary[0]||{attempts:0,averagePercentage:0,bestPercentage:0,passed:0},recentResults:history});
});
exports.certificateEligibility = asyncHandler(async (req,res) => {
  const result=await QuizResult.findOne({quiz:req.params.quizId,user:req.user._id}).sort({percentage:-1});
  if(!result) return res.status(404).json({success:false,message:"No attempt found"});
  res.json({success:true,eligible:result.passed,percentage:result.percentage,message:result.passed?"Eligible for certificate":"Minimum passing score not reached"});
});
