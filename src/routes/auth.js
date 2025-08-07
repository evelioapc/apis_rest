const Router = require('koa-router');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { userValidation } = require('../validation/schemas');

const router = new Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
router.post('/register', async (ctx) => {
  try {
    // Validate request body
    const { error, value } = userValidation.register.validate(ctx.request.body);
    if (error) {
      ctx.status = 400;
      ctx.body = {
        error: 'Validation Error',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      };
      return;
    }

    const { username, email, password, firstName, lastName } = value;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      ctx.status = 409;
      ctx.body = {
        error: 'User already exists',
        message: existingUser.email === email 
          ? 'A user with this email already exists'
          : 'A user with this username already exists'
      };
      return;
    }

    // Create new user
    const user = new User({
      username,
      email,
      password,
      firstName,
      lastName
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    ctx.status = 201;
    ctx.body = {
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route POST /api/auth/login
 * @desc Authenticate user and return token
 * @access Public
 */
router.post('/login', async (ctx) => {
  try {
    // Validate request body
    const { error, value } = userValidation.login.validate(ctx.request.body);
    if (error) {
      ctx.status = 400;
      ctx.body = {
        error: 'Validation Error',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      };
      return;
    }

    const { email, password } = value;

    // Find user by email
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      ctx.status = 401;
      ctx.body = {
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      };
      return;
    }

    // Check if user is active
    if (!user.isActive) {
      ctx.status = 401;
      ctx.body = {
        error: 'Account disabled',
        message: 'Your account has been disabled. Please contact support.'
      };
      return;
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      ctx.status = 401;
      ctx.body = {
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      };
      return;
    }

    // Update last login
    await user.updateLastLogin();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    ctx.body = {
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        lastLogin: user.lastLogin
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route POST /api/auth/refresh
 * @desc Refresh JWT token
 * @access Private
 */
router.post('/refresh', async (ctx) => {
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

    // Verify current token (allow expired tokens for refresh)
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name !== 'TokenExpiredError') {
        ctx.status = 401;
        ctx.body = {
          error: 'Invalid token',
          message: 'Token is malformed'
        };
        return;
      }
      // For expired tokens, decode without verification
      decoded = jwt.decode(token);
    }

    // Find user
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      ctx.status = 401;
      ctx.body = {
        error: 'Invalid token',
        message: 'User not found or account disabled'
      };
      return;
    }

    // Generate new token
    const newToken = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    ctx.body = {
      message: 'Token refreshed successfully',
      token: newToken,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route POST /api/auth/logout
 * @desc Logout user (placeholder for token blacklisting)
 * @access Private
 */
router.post('/logout', async (ctx) => {
  // In a real application, you might want to implement token blacklisting
  // For now, we'll just return a success message
  ctx.body = {
    message: 'Logout successful',
    note: 'Please remove the token from client storage'
  };
});

module.exports = router;
