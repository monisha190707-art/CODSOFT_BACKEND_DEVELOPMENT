const { body, param, query } = require("express-validator");

const createTaskRules = [
  body("title").trim().isLength({ min: 1, max: 120 }).withMessage("Title is required (max 120 characters)."),
  body("description").optional().isString().isLength({ max: 2000 }),
  body("status").optional().isIn(["pending", "completed"]),
  body("priority").optional().isIn(["low", "medium", "high"]),
  body("category").optional().isString().isLength({ max: 60 }),
  body("dueDate").optional({ values: "null" }).isISO8601().withMessage("dueDate must be a valid ISO date.")
];
const updateTaskRules = [
  param("id").isMongoId().withMessage("Invalid task ID."),
  body().custom(value => Object.keys(value).length > 0).withMessage("Provide at least one field to update."),
  body("title").optional().trim().isLength({ min: 1, max: 120 }),
  body("description").optional().isString().isLength({ max: 2000 }),
  body("status").optional().isIn(["pending", "completed"]),
  body("priority").optional().isIn(["low", "medium", "high"]),
  body("category").optional().isString().isLength({ max: 60 }),
  body("dueDate").optional({ values: "null" }).isISO8601()
];
const idRule = [param("id").isMongoId().withMessage("Invalid task ID.")];
const queryRules = [
  query("status").optional().isIn(["pending", "completed"]),
  query("priority").optional().isIn(["low", "medium", "high"]),
  query("category").optional().isString().isLength({ max: 60 })
];

module.exports = { createTaskRules, updateTaskRules, idRule, queryRules };
