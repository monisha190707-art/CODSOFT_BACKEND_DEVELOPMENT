const router = require("express").Router();
const { register, login } = require("../controllers/authController");
const { registerRules, loginRules } = require("../validators/authValidators");
const validate = require("../middleware/validate");

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string, example: Alex }
 *               email: { type: string, example: alex@example.com }
 *               password: { type: string, minLength: 8, example: securePass123 }
 *     responses:
 *       201: { description: Account created }
 *       400: { description: Validation error }
 *       409: { description: Email already registered }
 */
/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Login and receive a JWT
 *     tags: [Authentication]
 *     responses:
 *       200: { description: Login successful }
 *       401: { description: Invalid credentials }
 */
router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);
module.exports = router;
