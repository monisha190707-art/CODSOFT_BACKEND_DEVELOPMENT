const { body, query } = require("express-validator");

const authorRules = [
  body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Author name is required."),
  body("biography").optional().isString().isLength({ max: 2000 }),
  body("nationality").optional().isString().isLength({ max: 80 })
];

const bookRules = [
  body("title").trim().isLength({ min: 1, max: 180 }).withMessage("Book title is required."),
  body("isbn").trim().isLength({ min: 5, max: 25 }).withMessage("A valid ISBN value is required."),
  body("author").isMongoId().withMessage("A valid author ID is required."),
  body("category").optional().isString().isLength({ max: 80 }),
  body("publishedYear").optional().isInt({ min: 1000, max: 2100 }),
  body("totalCopies").optional().isInt({ min: 1 }),
  body("availableCopies").optional().isInt({ min: 0 })
];

const memberRules = [
  body("name").trim().isLength({ min: 2, max: 120 }),
  body("email").trim().isEmail(),
  body("membershipNumber").trim().isLength({ min: 2, max: 40 }),
  body("phone").optional().isString().isLength({ max: 25 }),
  body("active").optional().isBoolean()
];

const searchRules = [
  query("q").optional().isString().isLength({ max: 100 }),
  query("category").optional().isString().isLength({ max: 80 }),
  query("available").optional().isIn(["true", "false"]),
  query("active").optional().isIn(["true", "false"])
];

module.exports = { authorRules, bookRules, memberRules, searchRules };
