const { param, query } = require("express-validator");

const idRule = [param("id").isMongoId().withMessage("A valid MongoDB ID is required.")];
const paginationRules = [
  query("page").optional().isInt({ min: 1 }).withMessage("page must be a positive integer."),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit must be between 1 and 100.")
];

module.exports = { idRule, paginationRules };
