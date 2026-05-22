const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom } = require('../controllers/room.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

const roomIdParamValidator = [
	param('id').isInt({ min: 1 }).withMessage('Invalid ID').toInt()
];

const createRoomValidators = [
	body('title').trim().notEmpty().withMessage('Title is required'),
	body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number').toFloat(),
	body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Latitude invalide').toFloat(),
	body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Longitude invalide').toFloat(),
	body('address').trim().notEmpty().withMessage('Address is required'),
	body('city').trim().notEmpty().withMessage('City is required'),
	body('numberOfRooms').optional({ nullable: true }).isInt({ min: 1 }).withMessage('numberOfRooms must be >= 1').toInt(),
	body('description').optional({ nullable: true }).isString()
];

// GET /rooms - Get all rooms
router.get('/', getAllRooms);

// GET /rooms/:id - Get a single room
router.get('/:id', roomIdParamValidator, validate, getRoomById);

// POST /rooms - Create a room (JWT required)
router.post('/', authMiddleware, createRoomValidators, validate, createRoom);
// Note: on ajoutera le middleware JWT sur cette route à l'étape 3

//PUT update room
router.put('/:id', roomIdParamValidator, validate, updateRoom)

//DELETE room
router.delete('/:id', roomIdParamValidator, validate, deleteRoom)

module.exports = router;
