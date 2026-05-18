console.log("🔥 USER ROUTES LOADED");
const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById } = require('../controllers/user.controller');

// GET /users - Get all users
router.get('/', (req, res) => {
  console.log("🔥 GET ALL USERS HIT");
  res.json({ test: "all users" });
});

// GET /users/:id - Get user by ID
console.log("🔥 USER ROUTES LOADED");
router.get('/:id', (req, res) => {
  console.log("🔥 USER BY ID HIT");
  res.json({ ok: true });
});
module.exports = router;