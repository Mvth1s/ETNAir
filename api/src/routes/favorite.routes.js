const express = require('express');
const router = express.Router();
const { param } = require('express-validator');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

/**
 * @openapi
 * tags:
 *   - name: Favorites
 *     description: Favorites management
 */
const { getFavorites, addFavorite, removeFavorite } = require('../controllers/favorite.controller');

const roomIdParamValidator = [
  param('roomId').isInt({ min: 1 }).withMessage('Invalid room ID').toInt()
];


/**
 * @openapi
 * /favorites:
 *   get:
 *     tags: [Favorites]
 *     operationId: getFavorites
 *     x-handler: src/controllers/favorite.controller.js#getFavorites
 *     summary: Get current user's favorites
 *     responses:
 *       200:
 *         description: List of favorite rooms
 *         content:
 *           application/json:
 *             example:
 *               - id: 1
 *                 roomId: 12
 *                 userId: 3
 */
router.get('/', authMiddleware, getFavorites);


/**
 * @openapi
 * /favorites/{roomId}:
 *   post:
 *     tags: [Favorites]
 *     operationId: addFavorite
 *     x-handler: src/controllers/favorite.controller.js#addFavorite
 *     summary: Add a room to favorites
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Room added to favorites
 *       400:
 *         description: Invalid room ID
 *       401:
 *         description: Unauthorized
 */
router.post('/:roomId', authMiddleware, roomIdParamValidator, validate, addFavorite);


/**
 * @openapi
 * /favorites/{roomId}:
 *   delete:
 *     tags: [Favorites]
 *     operationId: removeFavorite
 *     x-handler: src/controllers/favorite.controller.js#removeFavorite
 *     summary: Remove a room from favorites
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Room removed from favorites
 *       400:
 *         description: Invalid room ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Favorite not found
 */
router.delete('/:roomId', authMiddleware, roomIdParamValidator, validate, removeFavorite);

module.exports = router;
