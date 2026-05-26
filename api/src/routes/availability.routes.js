const express = require('express');
const router = express.Router();
const { getAllAvailabilities, getAvailabilityById, createAvailability } = require('../controllers/availability.controller');
const authMiddleware = require('../middlewares/auth.middleware');

/**
 * @openapi
 * tags:
 *   - name: Availabilities
 *     description: Availability management
 */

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

module.exports = router;