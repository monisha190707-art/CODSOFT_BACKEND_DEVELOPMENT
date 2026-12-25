const router = require("express").Router();
const c = require("../controllers/authorController");
const validate = require("../middleware/validate");
const { authorRules } = require("../validators/catalogValidators");
const { idRule, paginationRules } = require("../validators/commonValidators");

router.post("/", authorRules, validate, c.create);
router.get("/", [...paginationRules], validate, c.list);
router.get("/:id", idRule, validate, c.get);
router.patch("/:id", idRule, validate, c.update);
router.delete("/:id", idRule, validate, c.remove);
module.exports = router;
