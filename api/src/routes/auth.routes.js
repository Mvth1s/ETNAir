const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login } = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');

/**
 * @openapi
 * tags:
 *   - name: Auth
 *     description: Authentication
 */

const registerValidators = [
	body('email').isEmail().withMessage('Email invalide').normalizeEmail(),
	body('password')
		.isString()
		.isLength({ min: 6 })
		.withMessage('Le mot de passe doit contenir au moins 6 caractères'),
	body('name').trim().notEmpty().withMessage('Le nom est obligatoire'),
	body('userType')
		.isIn(['admin', 'client'])
		.withMessage("Le type d'utilisateur doit être admin ou client")
];

const loginValidators = [
	body('email').isEmail().withMessage('Email invalide').normalizeEmail(),
	body('password').isString().notEmpty().withMessage('Le mot de passe est obligatoire')
];

// POST /auth/login - Login and get JWT token
/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     operationId: login
 *     x-handler: src/controllers/auth.controller.js#login
 *     summary: Login and get JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             email: alice@example.com
 *             password: password123
 *     responses:
 *       200:
 *         description: Token returned
 *         content:
 *           application/json:
 *             example:
 *               token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *               user:
 *                 id: 1
 *                 firstName: Alice
 *                 lastName: Martin
 *                 email: alice@example.com
 *                 userType: client
 *       400:
 *         description: Validation error
 *       401:
 *         description: Invalid credentials
 */
router.post('/register', registerValidators, validate, register);

// POST /auth/login - Login and get JWT token
/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     operationId: login
 *     x-handler: src/controllers/auth.controller.js#login
 *     summary: Login and get JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             email: alice@example.com
 *             password: password123
 *     responses:
 *       200:
 *         description: Token returned
 *         content:
 *           application/json:
 *             example:
 *               token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       400:
 *         description: Validation error
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', loginValidators, validate, login);

module.exports = router;