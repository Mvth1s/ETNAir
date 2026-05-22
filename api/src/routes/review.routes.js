const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { getAllReviews, getReviewById, createReview, deleteReview } = require('../controllers/review.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const reviewIdParamValidator = [
	param('id').isInt({ min: 1 }).withMessage('Invalid ID').toInt()
];

const createReviewValidators = [
	body('content').trim().notEmpty().withMessage('content is required'),
	body('rate').isInt({ min: 1, max: 5 }).withMessage('rate must be an integer between 1 and 5').toInt(),
	body('roomId').isInt({ min: 1 }).withMessage('roomId must be a positive integer').toInt(),
	body('bookingId').optional({ nullable: true }).isInt({ min: 1 }).withMessage('bookingId must be a positive integer').toInt()
];

// GET /reviews - Get all reviews
router.get('/', getAllReviews);

// GET /reviews/:id - Get a single review
router.get('/:id', reviewIdParamValidator, validate, getReviewById);

// POST /reviews - Create a review (JWT required later)
router.post('/', authMiddleware, createReviewValidators, validate, createReview);

// DELETE /reviews/:id - Delete a review
router.delete('/:id', authMiddleware, reviewIdParamValidator, validate, deleteReview);

module.exports = router;
