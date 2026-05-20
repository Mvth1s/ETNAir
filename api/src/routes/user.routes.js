const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/user.controller');

// GET /users - Get all users
router.get('/', getAllUsers);

// GET /users/:id - Get user by ID
router.get('/:id', getUserById);


// PUT user 
router.put('/:id', updateUser);

// DELETE user
router.delete('/:id', deleteUser)

module.exports = router;