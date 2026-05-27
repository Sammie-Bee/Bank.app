const mongoose = require('mongoose');
const User = require('../models/User');
const Transaction = require('../models/Transaction');

/**
 * Transfer money between accounts
 * POST /api/transactions/transfer
 */
exports.transferMoney = async (req, res, next) => {
  try {
    const { receiverAccountNumber, amount, description } = req.body;
    const senderId = req.user.id;

    // Validation
    if (!receiverAccountNumber || !amount) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide receiver account number and amount',
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Transfer amount must be greater than 0',
      });
    }

    // 1. Find sender
    const sender = await User.findById(senderId);
    
    if (!sender) {
      return res.status(404).json({
        status: 'error',
        message: 'Sender account not found',
      });
    }

    if (sender.status !== 'Active') {
      return res.status(403).json({
        status: 'error',
        message: `Cannot transfer from ${sender.status} account`,
      });
    }

    // 2. Find receiver by account number
    const receiver = await User.findOne({ 
      accountNumber: receiverAccountNumber.toString() 
    });

    if (!receiver) {
      return res.status(404).json({
        status: 'error',
        message: 'Receiver account not found',
      });
    }

    if (receiver.status !== 'Active') {
      return res.status(403).json({
        status: 'error',
        message: `Cannot transfer to ${receiver.status} account`,
      });
    }

    // 3. Verify sender has sufficient balance
    if (sender.balance < amount) {
      return res.status(400).json({
        status: 'error',
        message: `Insufficient balance. Current balance: ${sender.balance}`,
      });
    }

    // 4. Prevent self-transfer
    if (sender._id.equals(receiver._id)) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot transfer to your own account',
      });
    }

    // 5. Store balances before transaction
    const senderBalanceBefore = sender.balance;
    const receiverBalanceBefore = receiver.balance;

    // 6. Deduct from sender
    sender.balance = sender.balance - amount;
    await sender.save();

    // 7. Add to receiver
    receiver.balance = receiver.balance + amount;
    await receiver.save();

    // 8. Create transaction record
    const transaction = new Transaction({
      sender: sender._id,
      receiver: receiver._id,
      amount,
      type: 'transfer',
      description: description || '',
      status: 'completed',
    });

    await transaction.save();

    // Populate references for response
    await transaction.populate('sender', 'name email accountNumber');
    await transaction.populate('receiver', 'name email accountNumber');

    res.status(201).json({
      status: 'success',
      message: 'Transfer completed successfully',
      transaction: {
        id: transaction._id,
        sender: {
          id: sender._id,
          name: sender.name,
          email: sender.email,
          accountNumber: sender.accountNumber,
          balanceBefore: senderBalanceBefore,
          balanceAfter: sender.balance,
        },
        receiver: {
          id: receiver._id,
          name: receiver.name,
          email: receiver.email,
          accountNumber: receiver.accountNumber,
          balanceBefore: receiverBalanceBefore,
          balanceAfter: receiver.balance,
        },
        amount,
        type: 'transfer',
        description,
        status: 'completed',
        timestamp: transaction.timestamp,
      },
    });
  } catch (error) {
    console.error('Transfer error:', error);
    next(error);
  }
};

/**
 * Withdraw money from account
 * POST /api/transactions/withdraw
 */
exports.withdrawMoney = async (req, res, next) => {
  try {
    const { amount, description } = req.body;
    const userId = req.user.id;

    // Validation
    if (!amount) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide withdrawal amount',
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Withdrawal amount must be greater than 0',
      });
    }

    // 1. Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User account not found',
      });
    }

    if (user.status !== 'Active') {
      return res.status(403).json({
        status: 'error',
        message: `Cannot withdraw from ${user.status} account`,
      });
    }

    // 2. Verify sufficient balance
    if (user.balance < amount) {
      return res.status(400).json({
        status: 'error',
        message: `Insufficient balance. Current balance: ${user.balance}`,
      });
    }

    // 3. Store balance before
    const balanceBefore = user.balance;

    // 4. Deduct amount
    user.balance = user.balance - amount;
    await user.save();

    // 5. Create transaction record
    const transaction = new Transaction({
      sender: user._id,
      receiver: user._id, // Withdrawal to self
      amount,
      type: 'withdrawal',
      description: description || 'ATM Withdrawal',
      status: 'completed',
    });

    await transaction.save();

    res.status(201).json({
      status: 'success',
      message: 'Withdrawal completed successfully',
      transaction: {
        id: transaction._id,
        userId: user._id,
        accountNumber: user.accountNumber,
        amount,
        balanceBefore,
        balanceAfter: user.balance,
        type: 'withdrawal',
        description,
        status: 'completed',
        timestamp: transaction.timestamp,
      },
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    next(error);
  }
};

/**
 * Deposit money into user's account
 * POST /api/transactions/deposit
 */
exports.depositMoney = async (req, res, next) => {
  try {
    const { amount, providerRef, description } = req.body;
    const userId = req.user.id;

    if (!amount || amount <= 0) {
      return res.status(400).json({ status: 'error', message: 'Invalid amount' });
    }

    // 1. Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found' });
    }

    if (user.status !== 'Active') {
      return res.status(403).json({ status: 'error', message: `Cannot deposit to ${user.status} account` });
    }

    const balanceBefore = user.balance;

    // 2. Credit user
    user.balance = user.balance + amount;
    await user.save();

    // 3. Create transaction record (no sender)
    const transaction = new Transaction({
      sender: null,
      receiver: user._id,
      amount,
      type: 'deposit',
      description: description || 'Account deposit',
      status: 'completed',
      meta: { providerRef },
    });

    await transaction.save();

    res.status(201).json({
      status: 'success',
      message: 'Deposit completed successfully',
      transaction: {
        id: transaction._id,
        receiver: {
          id: user._id,
          accountNumber: user.accountNumber,
          balanceBefore,
          balanceAfter: user.balance,
        },
        amount,
        type: 'deposit',
        description,
        meta: { providerRef },
        status: 'completed',
        timestamp: transaction.timestamp,
      },
    });
  } catch (error) {
    console.error('Deposit error:', error);
    next(error);
  }
};

/**
 * Get transaction history with filtering
 * GET /api/transactions/history
 */
exports.getTransactionHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { type, status, limit = 20, skip = 0 } = req.query;

    const filter = {
      $or: [{ sender: userId }, { receiver: userId }],
    };

    if (type && ['transfer', 'withdrawal', 'deposit'].includes(type)) {
      filter.type = type;
    }

    if (status && ['pending', 'completed', 'failed'].includes(status)) {
      filter.status = status;
    }

    const total = await Transaction.countDocuments(filter);

    const transactions = await Transaction.find(filter)
      .populate('sender', 'name email accountNumber')
      .populate('receiver', 'name email accountNumber')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    res.status(200).json({
      status: 'success',
      total,
      count: transactions.length,
      transactions: transactions.map(tx => ({
        id: tx._id,
        sender: tx.sender
          ? {
              id: tx.sender._id,
              name: tx.sender.name,
              email: tx.sender.email,
              accountNumber: tx.sender.accountNumber,
            }
          : null,
        receiver: tx.receiver
          ? {
              id: tx.receiver._id,
              name: tx.receiver.name,
              email: tx.receiver.email,
              accountNumber: tx.receiver.accountNumber,
            }
          : null,
        amount: tx.amount,
        type: tx.type,
        description: tx.description,
        status: tx.status,
        timestamp: tx.timestamp,
        formattedDate: tx.formattedDate,
      })),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get transaction summary for dashboard
 * GET /api/transactions/summary
 */
exports.getTransactionSummary = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { days = 30 } = req.query;

    const dateFrom = new Date();
    dateFrom.setDate(dateFrom.getDate() - parseInt(days));

    const transactions = await Transaction.find({
      $or: [{ sender: userId }, { receiver: userId }],
      timestamp: { $gte: dateFrom },
    });

    let totalTransferred = 0;
    let totalWithdrawn = 0;
    let totalDeposited = 0;
    let transferCount = 0;
    let withdrawCount = 0;
    let depositCount = 0;

    transactions.forEach(tx => {
      if (tx.type === 'transfer') {
        totalTransferred += tx.amount;
        transferCount += 1;
      } else if (tx.type === 'withdrawal') {
        totalWithdrawn += tx.amount;
        withdrawCount += 1;
      } else if (tx.type === 'deposit') {
        totalDeposited += tx.amount;
        depositCount += 1;
      }
    });

    res.status(200).json({
      status: 'success',
      summary: {
        period: `Last ${days} days`,
        transfers: {
          count: transferCount,
          total: totalTransferred,
        },
        withdrawals: {
          count: withdrawCount,
          total: totalWithdrawn,
        },
        deposits: {
          count: depositCount,
          total: totalDeposited,
        },
        totalTransactions: transactions.length,
        totalAmount: totalTransferred + totalWithdrawn + totalDeposited,
      },
    });
  } catch (error) {
    next(error);
  }
};
