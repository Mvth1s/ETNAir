const express = require('express');
const router = express.Router();
const { getAllAvailabilities, getAvailabilityById, createAvailability } = require('../controllers/availability.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// GET /availabilities - Get all availabilities
router.get('/', getAllAvailabilities);

// GET /availabilities/:id - Get a single availability
router.get('/:id', getAvailabilityById);

// POST /availabilities - Create an availability (JWT required later)
router.post('/', authMiddleware, createAvailability);

module.exports = router;