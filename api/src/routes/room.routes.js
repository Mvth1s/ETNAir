const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { getAllRooms, getRoomById, createRoom, updateRoom, deleteRoom } = require('../controllers/room.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

/**
 * @openapi
 * tags:
 *   - name: Rooms
 *     description: Rooms management
 * components:
 *   schemas:
 *     Room:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 12
 *         title:
 *           type: string
 *           example: Loft lumineux
 *         price:
 *           type: number
 *           format: float
 *           example: 85.5
 *         city:
 *           type: string
 *           example: Paris
 */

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
/**
 * @openapi
 * /rooms:
 *   get:
 *     tags: [Rooms]
 *     operationId: getAllRooms
 *     x-handler: src/controllers/room.controller.js#getAllRooms
 *     summary: List rooms
 *     responses:
 *       200:
 *         description: Rooms list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Room'
 *             example:
 *               - id: 12
 *                 title: Loft lumineux
 *                 price: 85.5
 *                 city: Paris
 */
router.get('/', getAllRooms);

// GET /rooms/:id - Get a single room
/**
 * @openapi
 * /rooms/{id}:
 *   get:
 *     tags: [Rooms]
 *     operationId: getRoomById
 *     x-handler: src/controllers/room.controller.js#getRoomById
 *     summary: Get a room by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Room details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Room'
 *             example:
 *               id: 12
 *               title: Loft lumineux
 *               price: 85.5
 *               city: Paris
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Room not found
 */
router.get('/:id', roomIdParamValidator, validate, getRoomById);

// POST /rooms - Create a room (JWT required)
/**
 * @openapi
 * /rooms:
 *   post:
 *     tags: [Rooms]
 *     operationId: createRoom
 *     x-handler: src/controllers/room.controller.js#createRoom
 *     summary: Create a room
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             title: Loft lumineux
 *             description: Appartement proche du centre.
 *             price: 85.5
 *             numberOfRooms: 2
 *             latitude: 48.8566
 *             longitude: 2.3522
 *             address: 12 rue de Paris
 *             city: Paris
 *     responses:
 *       201:
 *         description: Room created
 */
router.post('/', authMiddleware, createRoomValidators, validate, createRoom);
// Note: on ajoutera le middleware JWT sur cette route à l'étape 3

//PUT update room
/**
 * @openapi
 * /rooms/{id}:
 *   put:
 *     tags: [Rooms]
 *     operationId: updateRoom
 *     x-handler: src/controllers/room.controller.js#updateRoom
 *     summary: Update a room
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             title: Loft renove
 *             price: 95
 *             city: Paris
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Room updated
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Room not found
 */
router.put('/:id', roomIdParamValidator, validate, updateRoom)

//DELETE room
/**
 * @openapi
 * /rooms/{id}:
 *   delete:
 *     tags: [Rooms]
 *     operationId: deleteRoom
 *     x-handler: src/controllers/room.controller.js#deleteRoom
 *     summary: Delete a room
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Room deleted
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Room not found
 */
router.delete('/:id', roomIdParamValidator, validate, deleteRoom)

module.exports = router;
