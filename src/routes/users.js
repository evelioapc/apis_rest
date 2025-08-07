const Router = require('koa-router');
const User = require('../models/User');
const { userValidation, queryValidation } = require('../validation/schemas');

const router = new Router();

/**
 * @route GET /api/users/profile
 * @desc Get current user profile
 * @access Private
 */
router.get('/profile', async (ctx) => {
  try {
    const user = await User.findById(ctx.state.user._id);
    
    if (!user) {
      ctx.status = 404;
      ctx.body = {
        error: 'User not found',
        message: 'User profile not found'
      };
      return;
    }

    ctx.body = {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        role: user.role,
        avatar: user.avatar,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route PUT /api/users/profile
 * @desc Update current user profile
 * @access Private
 */
router.put('/profile', async (ctx) => {
  try {
    // Validate request body
    const { error, value } = userValidation.update.validate(ctx.request.body);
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

    const userId = ctx.state.user._id;

    // Check if username or email already exists (if being updated)
    if (value.username || value.email) {
      const existingUser = await User.findOne({
        _id: { $ne: userId },
        $or: [
          ...(value.username ? [{ username: value.username }] : []),
          ...(value.email ? [{ email: value.email }] : [])
        ]
      });

      if (existingUser) {
        ctx.status = 409;
        ctx.body = {
          error: 'Conflict',
          message: existingUser.username === value.username 
            ? 'Username already exists'
            : 'Email already exists'
        };
        return;
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      value,
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      ctx.status = 404;
      ctx.body = {
        error: 'User not found',
        message: 'User profile not found'
      };
      return;
    }

    ctx.body = {
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        fullName: updatedUser.fullName,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        isActive: updatedUser.isActive,
        lastLogin: updatedUser.lastLogin,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route GET /api/users
 * @desc Get all users (admin only)
 * @access Private (Admin)
 */
router.get('/', async (ctx) => {
  try {
    // Check if user is admin
    if (ctx.state.user.role !== 'admin') {
      ctx.status = 403;
      ctx.body = {
        error: 'Access denied',
        message: 'Admin access required'
      };
      return;
    }

    // Validate query parameters
    const { error, value } = queryValidation.pagination.validate(ctx.query);
    if (error) {
      ctx.status = 400;
      ctx.body = {
        error: 'Invalid query parameters',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      };
      return;
    }

    const { page, limit, sort, search } = value;
    const skip = (page - 1) * limit;

    // Build query
    let query = {};
    if (search) {
      query = {
        $or: [
          { username: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } }
        ]
      };
    }

    // Get users with pagination
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      User.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    ctx.body = {
      users: users.map(user => ({
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        role: user.role,
        avatar: user.avatar,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      })),
      pagination: {
        currentPage: page,
        totalPages,
        totalUsers: total,
        hasNextPage,
        hasPrevPage,
        limit
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route GET /api/users/:id
 * @desc Get user by ID (admin only)
 * @access Private (Admin)
 */
router.get('/:id', async (ctx) => {
  try {
    // Check if user is admin or requesting own profile
    const requestedUserId = ctx.params.id;
    const currentUserId = ctx.state.user._id.toString();
    
    if (ctx.state.user.role !== 'admin' && requestedUserId !== currentUserId) {
      ctx.status = 403;
      ctx.body = {
        error: 'Access denied',
        message: 'You can only access your own profile'
      };
      return;
    }

    const user = await User.findById(requestedUserId);
    
    if (!user) {
      ctx.status = 404;
      ctx.body = {
        error: 'User not found',
        message: 'User with the specified ID was not found'
      };
      return;
    }

    ctx.body = {
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        role: user.role,
        avatar: user.avatar,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route PUT /api/users/:id
 * @desc Update user by ID (admin only)
 * @access Private (Admin)
 */
router.put('/:id', async (ctx) => {
  try {
    // Check if user is admin
    if (ctx.state.user.role !== 'admin') {
      ctx.status = 403;
      ctx.body = {
        error: 'Access denied',
        message: 'Admin access required'
      };
      return;
    }

    // Validate request body
    const { error, value } = userValidation.update.validate(ctx.request.body);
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

    const userId = ctx.params.id;

    // Check if username or email already exists (if being updated)
    if (value.username || value.email) {
      const existingUser = await User.findOne({
        _id: { $ne: userId },
        $or: [
          ...(value.username ? [{ username: value.username }] : []),
          ...(value.email ? [{ email: value.email }] : [])
        ]
      });

      if (existingUser) {
        ctx.status = 409;
        ctx.body = {
          error: 'Conflict',
          message: existingUser.username === value.username 
            ? 'Username already exists'
            : 'Email already exists'
        };
        return;
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      value,
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      ctx.status = 404;
      ctx.body = {
        error: 'User not found',
        message: 'User with the specified ID was not found'
      };
      return;
    }

    ctx.body = {
      message: 'User updated successfully',
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        fullName: updatedUser.fullName,
        role: updatedUser.role,
        avatar: updatedUser.avatar,
        isActive: updatedUser.isActive,
        lastLogin: updatedUser.lastLogin,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route DELETE /api/users/:id
 * @desc Delete user by ID (admin only)
 * @access Private (Admin)
 */
router.delete('/:id', async (ctx) => {
  try {
    // Check if user is admin
    if (ctx.state.user.role !== 'admin') {
      ctx.status = 403;
      ctx.body = {
        error: 'Access denied',
        message: 'Admin access required'
      };
      return;
    }

    const userId = ctx.params.id;

    // Prevent admin from deleting themselves
    if (userId === ctx.state.user._id.toString()) {
      ctx.status = 400;
      ctx.body = {
        error: 'Invalid operation',
        message: 'You cannot delete your own account'
      };
      return;
    }

    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
      ctx.status = 404;
      ctx.body = {
        error: 'User not found',
        message: 'User with the specified ID was not found'
      };
      return;
    }

    ctx.body = {
      message: 'User deleted successfully',
      deletedUser: {
        id: deletedUser._id,
        username: deletedUser.username,
        email: deletedUser.email
      }
    };
  } catch (error) {
    throw error;
  }
});

module.exports = router;
