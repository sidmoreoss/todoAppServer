var express = require("express");
var router = express.Router();
const taskController = require("../controllers/taskController");
const authMiddleware = require("../middlewares/auth");
const multer = require("multer");

const upload = multer({
  dest: "./public/data/uploads",
  fileFilter: function (req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
      return cb(new Error("Only image files are allowed!"), false);
    }
    cb(null, true);
  },
  limits: {
    fileSize: 1024 * 1024 * 2, // 2MB
    files: 1,
  },
});

/**
 * @openapi
 * tags:
 *   - name: Tasks
 *     description: Task management APIs
 */

/**
 * @openapi
 * /api/tasks:
 *   get:
 *     tags: [Tasks]
 *     summary: Get all tasks (paginated)
 *     description: Returns tasks with optional pagination, sorting, status filter, and text search on title/description.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number (1-based)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Page size
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         description: Field name to sort by (e.g. createdAt, updatedAt, title)
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *         description: Sort direction
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filter by status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Case-insensitive search across title and description
 *     responses:
 *       200:
 *         description: Paginated tasks
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalDocuments:
 *                   type: integer
 *                   example: 57
 *                 totalPages:
 *                   type: integer
 *                   example: 6
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 tasks:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 64f2b2e1a9d1
 *                       title:
 *                         type: string
 *                         example: Buy groceries
 *                       description:
 *                         type: string
 *                         example: Milk, eggs, bread
 *                       status:
 *                         type: string
 *                         example: pending
 *                       image:
 *                         type: string
 *                         nullable: true
 *                         example: public/data/uploads/abc123
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-01-10T12:00:00.000Z
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: 2026-01-10T12:30:00.000Z
 */
router.get("/", authMiddleware, taskController.getAllTasks);

/**
 * @openapi
 * /api/tasks/{id}:
 *   get:
 *     tags: [Tasks]
 *     summary: Get task by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Task found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   example: 64f2b2e1a9d1
 *                 title:
 *                   type: string
 *                   example: Buy groceries
 *                 description:
 *                   type: string
 *                   example: Milk, eggs, bread
 *                 status:
 *                   type: string
 *                   example: pending
 *                 image:
 *                   type: string
 *                   nullable: true
 *                   example: public/data/uploads/abc123
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: No task found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: No task found
 *                 statusCode:
 *                   type: integer
 *                   example: 404
 */
router.get("/:id", authMiddleware, taskController.getTask);

/**
 * @openapi
 * /api/tasks:
 *   post:
 *     tags: [Tasks]
 *     summary: Create a new task
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Buy groceries
 *               description:
 *                 type: string
 *                 example: Milk, eggs, bread
 *               status:
 *                 type: string
 *                 example: pending
 *             additionalProperties: true
 *     responses:
 *       200:
 *         description: Task created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   example: 64f2b2e1a9d1
 *                 title:
 *                   type: string
 *                   example: Buy groceries
 *                 description:
 *                   type: string
 *                   example: Milk, eggs, bread
 *                 status:
 *                   type: string
 *                   example: pending
 *                 image:
 *                   type: string
 *                   nullable: true
 *                   example: null
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 */
router.post("/", authMiddleware, taskController.createTask);

/**
 * @openapi
 * /api/tasks/{id}:
 *   put:
 *     tags: [Tasks]
 *     summary: Update a task
 *     description: Updates fields on a task and refreshes updatedAt server-side.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Buy groceries (updated)
 *               description:
 *                 type: string
 *                 example: Milk, eggs, bread, fruits
 *               status:
 *                 type: string
 *                 example: done
 *               image:
 *                 type: string
 *                 example: public/data/uploads/abc123
 *             additionalProperties: true
 *     responses:
 *       200:
 *         description: Task updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   example: 64f2b2e1a9d1
 *                 title:
 *                   type: string
 *                   example: Buy groceries (updated)
 *                 description:
 *                   type: string
 *                   example: Milk, eggs, bread, fruits
 *                 status:
 *                   type: string
 *                   example: done
 *                 image:
 *                   type: string
 *                   nullable: true
 *                   example: public/data/uploads/abc123
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 */
router.put("/:id", authMiddleware, taskController.updateTask);

/**
 * @openapi
 * /api/tasks/{id}:
 *   delete:
 *     tags: [Tasks]
 *     summary: Delete a task
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Deleted task (returned)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               nullable: true
 *               description: The deleted task document (or null if it did not exist)
 *               properties:
 *                 _id:
 *                   type: string
 *                   example: 64f2b2e1a9d1
 *                 title:
 *                   type: string
 *                   example: Buy groceries
 *                 description:
 *                   type: string
 *                   example: Milk, eggs, bread
 *                 status:
 *                   type: string
 *                   example: pending
 *                 image:
 *                   type: string
 *                   nullable: true
 *                   example: public/data/uploads/abc123
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 */
router.delete("/:id", authMiddleware, taskController.deleteTask);

/**
 * @openapi
 * /api/tasks/{id}/upload:
 *   post:
 *     tags: [Tasks]
 *     summary: Upload image for a task
 *     description: Uploads a single image file (jpg/jpeg/png/gif, max 2MB) and stores its path on the task as `image`.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [image]
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: File uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 message:
 *                   type: string
 *                   example: File has been uploaded successfully
 *                 path:
 *                   type: string
 *                   example: public/data/uploads/abc123
 *       404:
 *         description: Please upload a file
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Please upload a file
 *                 statusCode:
 *                   type: integer
 *                   example: 404
 */
router.post(
  "/:id/upload",
  authMiddleware,
  upload.single("image"),
  taskController.upload,
);

/**
 * @openapi
 * /api/tasks/{id}/uploads:
 *   get:
 *     tags: [Tasks]
 *     summary: Download the uploaded image for a task
 *     description: Returns the task image file via sendFile.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Task ID
 *     responses:
 *       200:
 *         description: Image file response
 *         content:
 *           image/*:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Task not found or no image available
 */
router.get("/:id/uploads", authMiddleware, taskController.uploads);

module.exports = router;
