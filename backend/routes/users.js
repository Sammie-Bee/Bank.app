const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');
const adminMiddleware = require('../middleware/admin');

/**
 * @route   GET /api/users/search
 * @desc    Search users by name, email, or account number
 * @access  Private
 */
router.get('/search', authMiddleware, userController.searchUsers);

/**
 * @route   GET /api/users
 * @desc    Get all users (admin only)
 * @access  Private/Admin
 */
router.get('/', authMiddleware, adminMiddleware, userController.getAllUsers);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get('/:id', authMiddleware, userController.getUser);

/**
 * @route   PATCH /api/users/:id
 * @desc    Update user profile
 * @access  Private
 */
router.patch('/:id', authMiddleware, userController.updateUser);

/**
 * @route   PATCH /api/users/:id/status
 * @desc    Update user status (admin only)
 * @access  Private/Admin
 */
router.patch('/:id/status', authMiddleware, adminMiddleware, userController.updateUserStatus);

/**
 * @route   GET /api/users/:id/balance
 * @desc    Get user balance
 * @access  Private
 */
router.get('/:id/balance', authMiddleware, userController.getBalance);

module.exports = router;
