const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Generate JWT Token
 */
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

/**
 * Register new user
 * POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide all required fields',
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        status: 'error',
        message: 'Email already registered',
      });
    }

    // Create user — ignore any client-supplied accountNumber and retry on rare duplicate-key races
    let user;
    const maxAttempts = 5;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        user = await User.create({
          name,
          email,
          password,
          role: role || 'user',
        });
        break; // success
      } catch (err) {
        // If duplicate key on accountNumber we retry; otherwise rethrow
        const isDupAccount = err && err.code === 11000 && err.keyPattern && err.keyPattern.accountNumber;
        if (isDupAccount && attempt < maxAttempts) {
          // small backoff before retry
          await new Promise(r => setTimeout(r, 50 * attempt));
          continue;
        }
        throw err;
      }
    }

    // Generate token
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        accountNumber: user.accountNumber,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password, adminCode, isAdmin } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide email and password',
      });
    }

    // Admin login validation
    if (isAdmin) {
      if (adminCode !== process.env.ADMIN_ACCESS_CODE) {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid admin access code',
        });
      }
    }

    // Find user and compare password
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password',
      });
    }

    // Check if account is active
    if (user.status !== 'Active') {
      return res.status(403).json({
        status: 'error',
        message: 'Account is not active. Please contact support.',
      });
    }

    // Determine role (admin if admin login with correct code)
    const role = isAdmin ? 'admin' : user.role;

    // Generate token with the appropriate role
    const token = generateToken(user._id, role);

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: role,
        accountNumber: user.accountNumber,
        balance: user.balance,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found',
      });
    }

    res.status(200).json({
      status: 'success',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        accountNumber: user.accountNumber,
        balance: user.balance,
        status: user.status,
      },
    });
  } catch (error) {
    next(error);
  }
};
