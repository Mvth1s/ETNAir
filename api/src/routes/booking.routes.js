const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { getAllBookings, getBookingById, createBooking, deleteBooking, updateBooking } = require('../controllers/booking.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

/**
 * @openapi
 * tags:
 *   - name: Bookings
 *     description: Booking management
 */

const bookingIdParamValidator = [
	param('id').isInt({ min: 1 }).withMessage('Invalid ID').toInt()
];

const createBookingValidators = [
	body('startDate').isISO8601().withMessage('startDate must be a valid ISO-8601 date'),
	body('endDate').isISO8601().withMessage('endDate must be a valid ISO-8601 date'),
	body('roomId').isInt({ min: 1 }).withMessage('roomId must be a positive integer').toInt()
];

// GET /bookings - Get all bookings
/**
 * @openapi
 * /bookings:
 *   get:
 *     tags: [Bookings]
 *     operationId: getAllBookings
 *     x-handler: src/controllers/booking.controller.js#getAllBookings
 *     summary: List bookings
 *     responses:
 *       200:
 *         description: Bookings list
 *         content:
 *           application/json:
 *             example:
 *               - id: 9
 *                 roomId: 12
 *                 userId: 3
 *                 startDate: 2026-06-01
 *                 endDate: 2026-06-03
 */
router.get('/', getAllBookings);

// GET /bookings/:id - Get a single booking
/**
 * @openapi
 * /bookings/{id}:
 *   get:
 *     tags: [Bookings]
 *     operationId: getBookingById
 *     x-handler: src/controllers/booking.controller.js#getBookingById
 *     summary: Get a booking by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Booking details
 *         content:
 *           application/json:
 *             example:
 *               id: 9
 *               roomId: 12
 *               userId: 3
 *               startDate: 2026-06-01
 *               endDate: 2026-06-03
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Booking not found
 */
router.get('/:id', bookingIdParamValidator, validate, getBookingById);

// POST /bookings - Create a booking (JWT required later)
/**
 * @openapi
 * /bookings:
 *   post:
 *     tags: [Bookings]
 *     operationId: createBooking
 *     x-handler: src/controllers/booking.controller.js#createBooking
 *     summary: Create a booking
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             roomId: 12
 *             startDate: 2026-06-01
 *             endDate: 2026-06-03
 *     responses:
 *       201:
 *         description: Booking created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', authMiddleware, createBookingValidators, validate, createBooking);

// DELETE /bookings/:id - Delete a booking
/**
 * @openapi
 * /bookings/{id}:
 *   delete:
 *     tags: [Bookings]
 *     operationId: deleteBooking
 *     x-handler: src/controllers/booking.controller.js#deleteBooking
 *     summary: Delete a booking
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Booking deleted
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Booking not found
 */
router.delete('/:id', authMiddleware, bookingIdParamValidator, validate, deleteBooking);

// PUT /bookings/:id - Update a booking
/**
 * @openapi
 * /bookings/{id}:
 *   put:
 *     tags: [Bookings]
 *     operationId: updateBooking
 *     x-handler: src/controllers/booking.controller.js#updateBooking
 *     summary: Update a booking
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             roomId: 12
 *             startDate: 2026-06-05
 *             endDate: 2026-06-06
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Booking updated
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Booking not found
 */
router.put('/:id', authMiddleware, bookingIdParamValidator, createBookingValidators, validate, updateBooking);

module.exports = router;