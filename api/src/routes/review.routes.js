const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { getAllReviews, getReviewById, createReview, deleteReview } = require('../controllers/review.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

/**
 * @openapi
 * tags:
 *   - name: Reviews
 *     description: Review management
 */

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
/**
 * @openapi
 * /reviews:
 *   get:
 *     tags: [Reviews]
 *     operationId: getAllReviews
 *     x-handler: src/controllers/review.controller.js#getAllReviews
 *     summary: List reviews
 *     responses:
 *       200:
 *         description: Reviews list
 *         content:
 *           application/json:
 *             example:
 *               - id: 4
 *                 roomId: 12
 *                 userId: 3
 *                 rate: 5
 *                 content: Super logement
 */
router.get('/', getAllReviews);

// GET /reviews/:id - Get a single review
/**
 * @openapi
 * /reviews/{id}:
 *   get:
 *     tags: [Reviews]
 *     operationId: getReviewById
 *     x-handler: src/controllers/review.controller.js#getReviewById
 *     summary: Get a review by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Review details
 *         content:
 *           application/json:
 *             example:
 *               id: 4
 *               roomId: 12
 *               userId: 3
 *               rate: 5
 *               content: Super logement
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Review not found
 */
router.get('/:id', reviewIdParamValidator, validate, getReviewById);

// POST /reviews - Create a review (JWT required later)
/**
 * @openapi
 * /reviews:
 *   post:
 *     tags: [Reviews]
 *     operationId: createReview
 *     x-handler: src/controllers/review.controller.js#createReview
 *     summary: Create a review
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             content: Super logement
 *             rate: 5
 *             roomId: 12
 *             bookingId: 9
 *     responses:
 *       201:
 *         description: Review created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/', authMiddleware, createReviewValidators, validate, createReview);

// DELETE /reviews/:id - Delete a review
/**
 * @openapi
 * /reviews/{id}:
 *   delete:
 *     tags: [Reviews]
 *     operationId: deleteReview
 *     x-handler: src/controllers/review.controller.js#deleteReview
 *     summary: Delete a review
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Review deleted
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Review not found
 */
router.delete('/:id', authMiddleware, reviewIdParamValidator, validate, deleteReview);

module.exports = router;
