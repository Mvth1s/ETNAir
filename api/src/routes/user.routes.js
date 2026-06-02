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
 *                 firstName: Alice
 *                 lastName: Martin
 *                 email: alice@example.com
 *                 userType: client
 *                 avatarUrl: https://example.com/avatar.jpg
 *                 country: France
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
 *               firstName: Alice
 *               lastName: Martin
 *               email: alice@example.com
 *               userType: client
 *               phone: "+33612345678"
 *               avatarUrl: https://example.com/avatar.jpg
 *               birthDate: "1990-05-15"
 *               gender: female
 *               country: France
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: User not found
 */
router.get('/:id', getUserById);

// PUT /users/:id - Update a user
/**
 * @openapi
 * /users/{id}:
 *   put:
 *     tags: [Users]
 *     operationId: updateUser
 *     x-handler: src/controllers/user.controller.js#updateUser
 *     summary: Update a user
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             firstName: Alice
 *             lastName: Martin
 *             email: alice@example.com
 *             phone: "+33612345678"
 *             avatarUrl: https://example.com/avatar.jpg
 *             birthDate: "1990-05-15"
 *             gender: female
 *             country: France
 *     responses:
 *       200:
 *         description: User updated
 *         content:
 *           application/json:
 *             example:
 *               message: User updated successfully
 *               user:
 *                 id: 1
 *                 firstName: Alice
 *                 lastName: Martin
 *                 email: alice@example.com
 *                 userType: client
 *                 phone: "+33612345678"
 *                 avatarUrl: https://example.com/avatar.jpg
 *                 birthDate: "1990-05-15"
 *                 gender: female
 *                 country: France
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: User not found
 */
router.put('/:id', updateUser);

// DELETE /users/:id - Delete a user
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
router.delete('/:id', deleteUser);

module.exports = router;