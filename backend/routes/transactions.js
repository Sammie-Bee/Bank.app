const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const transferController = require('../controllers/transferController');
const authMiddleware = require('../middleware/auth');

/**
 * @route   POST /api/transactions
 * @desc    Create a new transaction (transfer or withdrawal)
 * @access  Private
 */

router.post('/', authMiddleware, transactionController.createTransaction);

/**
 * Dedicated ACID transfer endpoint
 * POST /api/transactions/transfer
 */
router.post('/transfer', authMiddleware, transferController.transferMoney);

/**
 * Withdrawal endpoint using ACID transaction
 * POST /api/transactions/withdraw
 */
router.post('/withdraw', authMiddleware, transferController.withdrawMoney);

/**
 * Deposit endpoint (credit user's account)
 * POST /api/transactions/deposit
 */
router.post('/deposit', authMiddleware, transferController.depositMoney);

/**
 * @route   GET /api/transactions
 * @desc    Get all transactions for current user
 * @access  Private
 */
router.get('/', authMiddleware, transactionController.getTransactions);

/**
 * @route   GET /api/transactions/stats
 * @desc    Get transaction statistics for current user
 * @access  Private
 */

router.get('/stats', authMiddleware, transactionController.getStats);

/**
 * Transaction history and summary (transferController)
 */
router.get('/history', authMiddleware, transferController.getTransactionHistory);
router.get('/summary', authMiddleware, transferController.getTransactionSummary);

/**
 * @route   GET /api/transactions/:id
 * @desc    Get a single transaction by ID
 * @access  Private
 */
router.get('/:id', authMiddleware, transactionController.getTransaction);

module.exports = router;
