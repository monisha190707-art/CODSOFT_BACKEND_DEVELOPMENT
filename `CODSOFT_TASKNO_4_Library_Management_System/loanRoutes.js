const router = require("express").Router();
const { body, query, param } = require("express-validator");
const c = require("../controllers/loanController");
const validate = require("../middleware/validate");

router.post("/issue", [
  body("bookId").isMongoId().withMessage("Valid bookId is required."),
  body("memberId").isMongoId().withMessage("Valid memberId is required.")
], validate, c.issue);
router.post("/:id/return", [param("id").isMongoId()], validate, c.returnBook);
router.get("/", [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1, max: 100 }),
  query("status").optional().isIn(["issued", "returned"])
], validate, c.list);
module.exports = router;
