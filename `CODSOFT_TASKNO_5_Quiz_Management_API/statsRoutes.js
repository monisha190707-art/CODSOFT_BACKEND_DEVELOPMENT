const router=require("express").Router(); const c=require("../controllers/statsController"); const {protect,allowRoles}=require("../middleware/authMiddleware");
router.use(protect); router.get("/leaderboard",c.leaderboard); router.get("/performance/me",c.performance); router.get("/performance/:userId",allowRoles("admin"),c.performance); router.get("/certificate/:quizId",c.certificateEligibility);
module.exports=router;
