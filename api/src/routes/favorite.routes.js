const express = require('express');
const router = express.Router();
const { param } = require('express-validator');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { getFavorites, addFavorite, removeFavorite } = require('../controllers/favorite.controller');

const roomIdParamValidator = [
  param('roomId').isInt({ min: 1 }).withMessage('Invalid room ID').toInt()
];

// GET /favorites - Get current user's favorites
router.get('/', authMiddleware, getFavorites);

// POST /favorites/:roomId - Add a room to favorites
router.post('/:roomId', authMiddleware, roomIdParamValidator, validate, addFavorite);

// DELETE /favorites/:roomId - Remove a room from favorites
router.delete('/:roomId', authMiddleware, roomIdParamValidator, validate, removeFavorite);

module.exports = router;
