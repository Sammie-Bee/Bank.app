const User = require('../models/User');
const Transaction = require('../models/Transaction');

/**
 * Create a new transaction (transfer or withdrawal)
 * POST /api/transactions
 */
exports.createTransaction = async (req, res, next) => {
  try {
    const { receiverId, amount, type, description } = req.body;
    const senderId = req.user.id;

    // Validate input
    if (!receiverId || !amount || !type) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide receiverId, amount, and type',
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount must be greater than 0',
      });
    }

    if (!['transfer', 'withdrawal'].includes(type)) {
      return res.status(400).json({
        status: 'error',
        message: 'Transaction type must be "transfer" or "withdrawal"',
      });
    }

    // Get sender
    const sender = await User.findById(senderId);
    if (!sender) {
      return res.status(404).json({
        status: 'error',
        message: 'Sender not found',
      });
    }

    // Check sender balance
    if (sender.balance < amount) {
      return res.status(400).json({
        status: 'error',
        message: 'Insufficient balance for this transaction',
      });
    }

    // For transfer, validate receiver
    let receiver;
    if (type === 'transfer') {
      receiver = await User.findById(receiverId);
      if (!receiver) {
        return res.status(404).json({
          status: 'error',
          message: 'Receiver not found',
        });
      }

      if (senderId === receiverId) {
        return res.status(400).json({
          status: 'error',
          message: 'Cannot transfer to yourself',
        });
      }
    }

    // Create transaction
    const transaction = new Transaction({
      sender: senderId,
      receiver: receiverId,
      amount,
      type,
      description: description || '',
    });

    // Update sender balance
    sender.balance -= amount;
    await sender.save();

    // Update receiver balance if transfer
    if (type === 'transfer' && receiver) {
      receiver.balance += amount;
      await receiver.save();
    }

    // Save transaction
    await transaction.save();
    await transaction.populate('sender', 'name email accountNumber');
    await transaction.populate('receiver', 'name email accountNumber');

    res.status(201).json({
      status: 'success',
      message: `${type.charAt(0).toUpperCase() + type.slice(1)} completed successfully`,
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all transactions for the current user
 * GET /api/transactions
 */
exports.getTransactions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { type, status, limit = 10, skip = 0 } = req.query;

    // Build filter
    const filter = {
      $or: [{ sender: userId }, { receiver: userId }],
    };

    if (type) {
      filter.type = type;
    }

    if (status) {
      filter.status = status;
    }

    // Get total count
    const total = await Transaction.countDocuments(filter);

    // Get transactions
    const transactions = await Transaction.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    res.status(200).json({
      status: 'success',
      total,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single transaction by ID
 * GET /api/transactions/:id
 */
exports.getTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('sender', 'name email accountNumber')
      .populate('receiver', 'name email accountNumber');

    if (!transaction) {
      return res.status(404).json({
        status: 'error',
        message: 'Transaction not found',
      });
    }

    // Check if user is involved in transaction
    const senderId = transaction.sender?._id ?? transaction.sender;
    const receiverId = transaction.receiver?._id ?? transaction.receiver;
    const userId = String(req.user.id);
    const isSender = senderId ? String(senderId) === userId : false;
    const isReceiver = receiverId ? String(receiverId) === userId : false;

    if (!isSender && !isReceiver) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to view this transaction',
      });
    }

    res.status(200).json({
      status: 'success',
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get transaction statistics for current user
 * GET /api/transactions/stats
 */
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const stats = await Transaction.aggregate([
      {
        $match: {
          $or: [{ sender: mongoose.Types.ObjectId(userId) }, { receiver: mongoose.Types.ObjectId(userId) }],
        },
      },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          total: { $sum: '$amount' },
        },
      },
    ]);

    res.status(200).json({
      status: 'success',
      stats,
    });
  } catch (error) {
    next(error);
  }
};
