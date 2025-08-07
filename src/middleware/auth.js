const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * JWT Authentication middleware
 */
module.exports = async (ctx, next) => {
  try {
    const token = ctx.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      ctx.status = 401;
      ctx.body = {
        error: 'Access denied',
        message: 'No token provided'
      };
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      ctx.status = 401;
      ctx.body = {
        error: 'Invalid token',
        message: 'User not found'
      };
      return;
    }

    // Add user to context
    ctx.state.user = user;
    
    await next();
  } catch (error) {
    ctx.status = 401;
    ctx.body = {
      error: 'Invalid token',
      message: error.message
    };
  }
};
