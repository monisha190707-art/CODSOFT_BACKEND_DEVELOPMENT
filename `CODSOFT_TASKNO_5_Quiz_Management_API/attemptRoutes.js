const router=require("express").Router(); const c=require("../controllers/attemptController"); const {protect}=require("../middleware/authMiddleware");
router.use(protect); router.post("/:quizId/submit",c.submitAttempt); router.get("/history/me",c.myHistory); router.get("/results/:resultId",c.resultById);
module.exports=router;
