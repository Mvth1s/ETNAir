const express = require('express');
const router = express.Router();
const { getAllBookings, getBookingById, createBooking } = require('../controllers/booking.controller');

// GET /bookings - Get all bookings
router.get('/', getAllBookings);

// GET /bookings/:id - Get a single booking
router.get('/:id', getBookingById);

// POST /bookings - Create a booking (JWT required later)
router.post('/', createBooking);

module.exports = router;