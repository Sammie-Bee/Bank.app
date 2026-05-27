const jwt = require('jsonwebtoken');

/**
 * Verify JWT authentication token
 * Extracts token from Authorization header and validates it
 */
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'No authorization token provided',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Token has expired',
      });
    }
    return res.status(401).json({
      status: 'error',
      message: 'Invalid authentication token',
    });
  }
};

module.exports = authMiddleware;
