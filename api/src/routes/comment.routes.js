const express = require('express');
const router = express.Router();
const { getAllComments, getCommentById, createComment } = require('../controllers/comment.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// GET /comments - Get all comments
router.get('/', getAllComments);

// GET /comments/:id - Get a single comment
router.get('/:id', getCommentById);

// POST /comments - Create a comment (JWT required later)
router.post('/', authMiddleware, createComment);

module.exports = router;