const router = require("express").Router();
const c = require("../controllers/memberController");
const validate = require("../middleware/validate");
const { memberRules, searchRules } = require("../validators/catalogValidators");
const { idRule, paginationRules } = require("../validators/commonValidators");

router.post("/", memberRules, validate, c.create);
router.get("/", [...searchRules, ...paginationRules], validate, c.list);
router.get("/:id", idRule, validate, c.get);
router.patch("/:id", idRule, validate, c.update);
router.delete("/:id", idRule, validate, c.remove);
module.exports = router;
