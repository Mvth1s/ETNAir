const express = require('express');
const router = express.Router();
const { getAllReviews, getReviewById, createReview } = require('../controllers/review.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// GET /reviews - Get all reviews
router.get('/', getAllReviews);

// GET /reviews/:id - Get a single review
router.get('/:id', getReviewById);

// POST /reviews - Create a review (JWT required later)
router.post('/', authMiddleware, createReview);

module.exports = router;
