const router = require("express").Router();
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const { createTaskRules, updateTaskRules, idRule, queryRules } = require("../validators/taskValidators");
const controller = require("../controllers/taskController");

router.use(protect);

/**
 * @openapi
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       properties:
 *         title: { type: string }
 *         description: { type: string }
 *         status: { type: string, enum: [pending, completed] }
 *         priority: { type: string, enum: [low, medium, high] }
 *         category: { type: string }
 *         dueDate: { type: string, format: date-time, nullable: true }
 */
/**
 * @openapi
 * /api/tasks:
 *   get:
 *     summary: List tasks; optionally filter by status, priority or category
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, completed] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task list }
 *       401: { description: Unauthorized }
 *   post:
 *     summary: Create a task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Task' }
 *     responses:
 *       201: { description: Task created }
 *       400: { description: Validation error }
 */
/**
 * @openapi
 * /api/tasks/{id}:
 *   get:
 *     summary: Retrieve one task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task details }
 *       404: { description: Task not found }
 *   patch:
 *     summary: Update task fields or completion status
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/Task' }
 *     responses:
 *       200: { description: Task updated }
 *       400: { description: Validation error }
 *       404: { description: Task not found }
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task deleted }
 *       404: { description: Task not found }
 */
router.route("/")
  .get(queryRules, validate, controller.getTasks)
  .post(createTaskRules, validate, controller.createTask);

router.route("/:id")
  .get(idRule, validate, controller.getTask)
  .patch(updateTaskRules, validate, controller.updateTask)
  .delete(idRule, validate, controller.deleteTask);

module.exports = router;
