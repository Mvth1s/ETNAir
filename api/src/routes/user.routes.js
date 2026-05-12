const express = require('express');
const router = express.Router();
const { getAllUsers, createUser } = require('../controllers/user.controller');

// GET /users - Get all users
router.get('/', getAllUsers);

// POST /users - Create a new user
router.post('/', createUser);

module.exports = router;