const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { getAllBookings, getBookingById, createBooking, deleteBooking, updateBooking } = require('../controllers/booking.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const bookingIdParamValidator = [
	param('id').isInt({ min: 1 }).withMessage('Invalid ID').toInt()
];

const createBookingValidators = [
	body('startDate').isISO8601().withMessage('startDate must be a valid ISO-8601 date'),
	body('endDate').isISO8601().withMessage('endDate must be a valid ISO-8601 date'),
	body('roomId').isInt({ min: 1 }).withMessage('roomId must be a positive integer').toInt()
];

// GET /bookings - Get all bookings
router.get('/', getAllBookings);

// GET /bookings/:id - Get a single booking
router.get('/:id', bookingIdParamValidator, validate, getBookingById);

// POST /bookings - Create a booking (JWT required later)
router.post('/', authMiddleware, createBookingValidators, validate, createBooking);

// DELETE /bookings/:id - Delete a booking
router.delete('/:id', authMiddleware, bookingIdParamValidator, validate, deleteBooking);

// PUT /bookings/:id - Update a booking
router.put('/:id', authMiddleware, bookingIdParamValidator, createBookingValidators, validate, updateBooking);

module.exports = router;