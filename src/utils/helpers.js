/**
 * Response utility functions
 */
class ResponseUtil {
  /**
   * Success response
   */
  static success(ctx, data, message = 'Success', statusCode = 200) {
    ctx.status = statusCode;
    ctx.body = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Error response
   */
  static error(ctx, message = 'Internal Server Error', statusCode = 500, errors = null) {
    ctx.status = statusCode;
    ctx.body = {
      success: false,
      message,
      ...(errors && { errors }),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Validation error response
   */
  static validationError(ctx, errors) {
    ctx.status = 400;
    ctx.body = {
      success: false,
      message: 'Validation Error',
      errors,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Not found response
   */
  static notFound(ctx, message = 'Resource not found') {
    ctx.status = 404;
    ctx.body = {
      success: false,
      message,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Unauthorized response
   */
  static unauthorized(ctx, message = 'Unauthorized access') {
    ctx.status = 401;
    ctx.body = {
      success: false,
      message,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Forbidden response
   */
  static forbidden(ctx, message = 'Access forbidden') {
    ctx.status = 403;
    ctx.body = {
      success: false,
      message,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Conflict response
   */
  static conflict(ctx, message = 'Resource conflict') {
    ctx.status = 409;
    ctx.body = {
      success: false,
      message,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Paginated response
   */
  static paginated(ctx, data, pagination, message = 'Success') {
    ctx.status = 200;
    ctx.body = {
      success: true,
      message,
      data,
      pagination,
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Pagination utility
 */
class PaginationUtil {
  /**
   * Calculate pagination metadata
   */
  static getPaginationMeta(page, limit, total) {
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return {
      currentPage: page,
      totalPages,
      totalItems: total,
      itemsPerPage: limit,
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null
    };
  }

  /**
   * Get skip value for MongoDB queries
   */
  static getSkip(page, limit) {
    return (page - 1) * limit;
  }
}

/**
 * Query utility functions
 */
class QueryUtil {
  /**
   * Build MongoDB sort object from string
   */
  static buildSort(sortString) {
    if (!sortString) return { createdAt: -1 };

    const sort = {};
    const fields = sortString.split(',');

    fields.forEach(field => {
      const trimmed = field.trim();
      if (trimmed.startsWith('-')) {
        sort[trimmed.substring(1)] = -1;
      } else {
        sort[trimmed] = 1;
      }
    });

    return sort;
  }

  /**
   * Build search query for text search
   */
  static buildSearchQuery(search, fields = []) {
    if (!search) return {};

    if (fields.length === 0) {
      return { $text: { $search: search } };
    }

    return {
      $or: fields.map(field => ({
        [field]: { $regex: search, $options: 'i' }
      }))
    };
  }

  /**
   * Sanitize query parameters
   */
  static sanitizeQuery(query) {
    const sanitized = {};
    
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }
}

/**
 * Date utility functions
 */
class DateUtil {
  /**
   * Format date to ISO string
   */
  static toISOString(date) {
    return new Date(date).toISOString();
  }

  /**
   * Get date range for filtering
   */
  static getDateRange(startDate, endDate) {
    const range = {};
    
    if (startDate) {
      range.$gte = new Date(startDate);
    }
    
    if (endDate) {
      range.$lte = new Date(endDate);
    }

    return Object.keys(range).length > 0 ? range : null;
  }

  /**
   * Check if date is valid
   */
  static isValidDate(date) {
    return date instanceof Date && !isNaN(date);
  }
}

module.exports = {
  ResponseUtil,
  PaginationUtil,
  QueryUtil,
  DateUtil
};
