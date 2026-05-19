const express = require('express');
const router = express.Router();
const { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom } = require('../controllers/room.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// GET /rooms - Get all rooms
router.get('/', getAllRooms);

// GET /rooms/:id - Get a single room
router.get('/:id', getRoomById);

// POST /rooms - Create a room (JWT required)
router.post('/', authMiddleware, createRoom);
// Note: on ajoutera le middleware JWT sur cette route à l'étape 3

//PUT update room
router.put('/:id', updateRoom)

//DELETE room
router.delete('/:id', deleteRoom)

module.exports = router;
