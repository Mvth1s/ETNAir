const express = require('express');
const router = express.Router();
const { getAllBookings, getBookingById, createBooking, deleteBooking, updateBooking } = require('../controllers/booking.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// GET /bookings - Get all bookings
router.get('/', getAllBookings);

// GET /bookings/:id - Get a single booking
router.get('/:id', getBookingById);

// POST /bookings - Create a booking (JWT required later)
router.post('/', authMiddleware, createBooking);

// DELETE /bookings/:id - Delete a booking
router.delete('/:id', authMiddleware, deleteBooking);

// PUT /bookings/:id - Update a booking
router.put('/:id', authMiddleware, updateBooking);

module.exports = router;