/**
 * Global error handler middleware
 */
module.exports = async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    // Log error for debugging
    console.error('Error:', err);

    // Default error status and message
    ctx.status = err.status || err.statusCode || 500;
    
    const response = {
      error: err.message || 'Internal Server Error',
      status: ctx.status
    };

    // Add stack trace in development
    if (process.env.NODE_ENV === 'development') {
      response.stack = err.stack;
    }

    // Handle specific error types
    if (err.name === 'ValidationError') {
      ctx.status = 400;
      response.error = 'Validation Error';
      response.details = err.details || err.message;
    }

    if (err.name === 'CastError') {
      ctx.status = 400;
      response.error = 'Invalid ID format';
    }

    if (err.code === 11000) {
      ctx.status = 409;
      response.error = 'Duplicate entry';
      response.field = Object.keys(err.keyPattern)[0];
    }

    if (err.name === 'JsonWebTokenError') {
      ctx.status = 401;
      response.error = 'Invalid token';
    }

    if (err.name === 'TokenExpiredError') {
      ctx.status = 401;
      response.error = 'Token expired';
    }

    ctx.body = response;

    // Emit error event for logging
    ctx.app.emit('error', err, ctx);
  }
};
