const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser } = require('../controllers/user.controller');

/**
 * @openapi
 * tags:
 *   - name: Users
 *     description: User management
 */

// GET /users - Get all users
/**
 * @openapi
 * /users:
 *   get:
 *     tags: [Users]
 *     operationId: getAllUsers
 *     x-handler: src/controllers/user.controller.js#getAllUsers
 *     summary: List users
 *     responses:
 *       200:
 *         description: Users list
 *         content:
 *           application/json:
 *             example:
 *               - id: 1
 *                 name: Alice Martin
 *                 email: alice@example.com
 */
router.get('/', getAllUsers);

// GET /users/:id - Get user by ID
/**
 * @openapi
 * /users/{id}:
 *   get:
 *     tags: [Users]
 *     operationId: getUserById
 *     x-handler: src/controllers/user.controller.js#getUserById
 *     summary: Get a user by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User details
 *         content:
 *           application/json:
 *             example:
 *               id: 1
 *               name: Alice Martin
 *               email: alice@example.com
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: User not found
 */
router.get('/:id', getUserById);


// PUT user 
/**
 * @openapi
 * /users/{id}:
 *   put:
 *     tags: [Users]
 *     operationId: updateUser
 *     x-handler: src/controllers/user.controller.js#updateUser
 *     summary: Update a user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             name: Alice Martin
 *             email: alice@example.com
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User updated
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: User not found
 */
router.put('/:id', updateUser);

// DELETE user
/**
 * @openapi
 * /users/{id}:
 *   delete:
 *     tags: [Users]
 *     operationId: deleteUser
 *     x-handler: src/controllers/user.controller.js#deleteUser
 *     summary: Delete a user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User deleted
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: User not found
 */
router.delete('/:id', deleteUser)

module.exports = router;