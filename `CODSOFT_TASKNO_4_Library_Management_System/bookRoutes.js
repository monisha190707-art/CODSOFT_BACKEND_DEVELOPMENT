const router = require("express").Router();
const c = require("../controllers/bookController");
const validate = require("../middleware/validate");
const { bookRules, searchRules } = require("../validators/catalogValidators");
const { idRule, paginationRules } = require("../validators/commonValidators");

router.post("/", bookRules, validate, c.create);
router.get("/", [...searchRules, ...paginationRules], validate, c.list);
router.get("/:id", idRule, validate, c.get);
router.patch("/:id", idRule, validate, c.update);
router.delete("/:id", idRule, validate, c.remove);
module.exports = router;
