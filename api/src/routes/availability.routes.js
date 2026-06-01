const express = require('express');
const router = express.Router();
const { param, body } = require('express-validator');
const { getAllAvailabilities, getAvailabilityById, createAvailability, updateAvailability, deleteAvailability } = require('../controllers/availability.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

/**
 * @openapi
 * tags:
 *   - name: Availabilities
 *     description: Availability management
 */

const idParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('Invalid ID').toInt()
];

const updateAvailabilityValidators = [
  body('startDate').notEmpty().withMessage('startDate is required'),
  body('endDate').notEmpty().withMessage('endDate is required')
];

// GET /availabilities - Get all availabilities
/**
 * @openapi
 * /availabilities:
 *   get:
 *     tags: [Availabilities]
 *     operationId: getAllAvailabilities
 *     x-handler: src/controllers/availability.controller.js#getAllAvailabilities
 *     summary: List availabilities
 *     responses:
 *       200:
 *         description: Availabilities list
 *         content:
 *           application/json:
 *             example:
 *               - id: 5
 *                 roomId: 12
 *                 startDate: 2026-05-01
 *                 endDate: 2026-05-10
 *                 isAvailable: true
 */
router.get('/', getAllAvailabilities);

// GET /availabilities/:id - Get a single availability
/**
 * @openapi
 * /availabilities/{id}:
 *   get:
 *     tags: [Availabilities]
 *     operationId: getAvailabilityById
 *     x-handler: src/controllers/availability.controller.js#getAvailabilityById
 *     summary: Get an availability by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Availability details
 *         content:
 *           application/json:
 *             example:
 *               id: 5
 *               roomId: 12
 *               startDate: 2026-05-01
 *               endDate: 2026-05-10
 *               isAvailable: true
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Availability not found
 */
router.get('/:id', getAvailabilityById);

// POST /availabilities - Create an availability (JWT required later)
/**
 * @openapi
 * /availabilities:
 *   post:
 *     tags: [Availabilities]
 *     operationId: createAvailability
 *     x-handler: src/controllers/availability.controller.js#createAvailability
 *     summary: Create an availability
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             roomId: 12
 *             startDate: 2026-05-01
 *             endDate: 2026-05-10
 *             isAvailable: true
 *     responses:
 *       201:
 *         description: Availability created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', authMiddleware, createAvailability);

// PUT /availabilities/:id - Update availability dates
/**
 * @openapi
 * /availabilities/{id}:
 *   put:
 *     tags: [Availabilities]
 *     operationId: updateAvailability
 *     x-handler: src/controllers/availability.controller.js#updateAvailability
 *     summary: Update availability dates (can extend but not reduce if booking exists)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             startDate: 2026-05-01
 *             endDate: 2026-05-15
 *     responses:
 *       200:
 *         description: Availability updated successfully
 *         content:
 *           application/json:
 *             example:
 *               id: 5
 *               roomId: 12
 *               startDate: 2026-05-01
 *               endDate: 2026-05-15
 *               isAvailable: true
 *       400:
 *         description: Invalid request or cannot shorten availability due to existing booking
 *       404:
 *         description: Availability not found
 *       401:
 *         description: Unauthorized
 */
router.put('/:id', authMiddleware, ...idParamValidator, ...updateAvailabilityValidators, validate, updateAvailability);


// DELETE /availabilities/:id - Delete an availability
/**
 * @openapi
 * /availabilities/{id}:
 *   delete:
 *     tags: [Availabilities]
 *     operationId: deleteAvailability
 *     x-handler: src/controllers/availability.controller.js#deleteAvailability
 *     summary: Delete an availability (only if no booking or booking starts in more than 1 month)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Availability deleted
 *       400:
 *         description: Cannot delete due to booking constraint
 *       404:
 *         description: Availability not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id', authMiddleware, ...idParamValidator, validate, deleteAvailability);

module.exports = router;