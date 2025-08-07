const Joi = require('joi');

// User validation schemas
const userValidation = {
  register: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .required()
      .messages({
        'string.alphanum': 'Username must only contain alphanumeric characters',
        'string.min': 'Username must be at least 3 characters long',
        'string.max': 'Username cannot exceed 30 characters',
        'any.required': 'Username is required'
      }),
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .min(6)
      .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])'))
      .required()
      .messages({
        'string.min': 'Password must be at least 6 characters long',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
        'any.required': 'Password is required'
      }),
    firstName: Joi.string()
      .trim()
      .max(50)
      .required()
      .messages({
        'string.max': 'First name cannot exceed 50 characters',
        'any.required': 'First name is required'
      }),
    lastName: Joi.string()
      .trim()
      .max(50)
      .required()
      .messages({
        'string.max': 'Last name cannot exceed 50 characters',
        'any.required': 'Last name is required'
      })
  }),

  login: Joi.object({
    email: Joi.string()
      .email()
      .required()
      .messages({
        'string.email': 'Please provide a valid email address',
        'any.required': 'Email is required'
      }),
    password: Joi.string()
      .required()
      .messages({
        'any.required': 'Password is required'
      })
  }),

  update: Joi.object({
    username: Joi.string()
      .alphanum()
      .min(3)
      .max(30)
      .messages({
        'string.alphanum': 'Username must only contain alphanumeric characters',
        'string.min': 'Username must be at least 3 characters long',
        'string.max': 'Username cannot exceed 30 characters'
      }),
    email: Joi.string()
      .email()
      .messages({
        'string.email': 'Please provide a valid email address'
      }),
    firstName: Joi.string()
      .trim()
      .max(50)
      .messages({
        'string.max': 'First name cannot exceed 50 characters'
      }),
    lastName: Joi.string()
      .trim()
      .max(50)
      .messages({
        'string.max': 'Last name cannot exceed 50 characters'
      }),
    avatar: Joi.string()
      .uri()
      .allow(null)
      .messages({
        'string.uri': 'Avatar must be a valid URL'
      })
  })
};

// Product validation schemas
const productValidation = {
  create: Joi.object({
    name: Joi.string()
      .trim()
      .max(100)
      .required()
      .messages({
        'string.max': 'Product name cannot exceed 100 characters',
        'any.required': 'Product name is required'
      }),
    description: Joi.string()
      .max(1000)
      .required()
      .messages({
        'string.max': 'Description cannot exceed 1000 characters',
        'any.required': 'Product description is required'
      }),
    price: Joi.number()
      .positive()
      .precision(2)
      .required()
      .messages({
        'number.positive': 'Price must be a positive number',
        'any.required': 'Price is required'
      }),
    category: Joi.string()
      .valid('electronics', 'clothing', 'books', 'home', 'sports', 'toys', 'other')
      .required()
      .messages({
        'any.only': 'Category must be one of: electronics, clothing, books, home, sports, toys, other',
        'any.required': 'Category is required'
      }),
    brand: Joi.string()
      .trim()
      .max(50)
      .messages({
        'string.max': 'Brand name cannot exceed 50 characters'
      }),
    sku: Joi.string()
      .trim()
      .uppercase()
      .required()
      .messages({
        'any.required': 'SKU is required'
      }),
    stock: Joi.number()
      .integer()
      .min(0)
      .required()
      .messages({
        'number.min': 'Stock cannot be negative',
        'number.integer': 'Stock must be a whole number',
        'any.required': 'Stock quantity is required'
      }),
    images: Joi.array()
      .items(
        Joi.object({
          url: Joi.string().uri().required(),
          alt: Joi.string().allow('')
        })
      )
      .min(1)
      .messages({
        'array.min': 'At least one image is required'
      }),
    specifications: Joi.object().pattern(
      Joi.string(),
      Joi.string()
    ),
    tags: Joi.array()
      .items(Joi.string().trim().lowercase()),
    weight: Joi.object({
      value: Joi.number().positive(),
      unit: Joi.string().valid('kg', 'g', 'lb', 'oz').default('kg')
    }),
    dimensions: Joi.object({
      length: Joi.number().positive(),
      width: Joi.number().positive(),
      height: Joi.number().positive(),
      unit: Joi.string().valid('cm', 'in', 'm').default('cm')
    })
  }),

  update: Joi.object({
    name: Joi.string()
      .trim()
      .max(100)
      .messages({
        'string.max': 'Product name cannot exceed 100 characters'
      }),
    description: Joi.string()
      .max(1000)
      .messages({
        'string.max': 'Description cannot exceed 1000 characters'
      }),
    price: Joi.number()
      .positive()
      .precision(2)
      .messages({
        'number.positive': 'Price must be a positive number'
      }),
    category: Joi.string()
      .valid('electronics', 'clothing', 'books', 'home', 'sports', 'toys', 'other')
      .messages({
        'any.only': 'Category must be one of: electronics, clothing, books, home, sports, toys, other'
      }),
    brand: Joi.string()
      .trim()
      .max(50)
      .messages({
        'string.max': 'Brand name cannot exceed 50 characters'
      }),
    sku: Joi.string()
      .trim()
      .uppercase(),
    stock: Joi.number()
      .integer()
      .min(0)
      .messages({
        'number.min': 'Stock cannot be negative',
        'number.integer': 'Stock must be a whole number'
      }),
    images: Joi.array()
      .items(
        Joi.object({
          url: Joi.string().uri().required(),
          alt: Joi.string().allow('')
        })
      ),
    specifications: Joi.object().pattern(
      Joi.string(),
      Joi.string()
    ),
    tags: Joi.array()
      .items(Joi.string().trim().lowercase()),
    weight: Joi.object({
      value: Joi.number().positive(),
      unit: Joi.string().valid('kg', 'g', 'lb', 'oz')
    }),
    dimensions: Joi.object({
      length: Joi.number().positive(),
      width: Joi.number().positive(),
      height: Joi.number().positive(),
      unit: Joi.string().valid('cm', 'in', 'm')
    }),
    isActive: Joi.boolean()
  })
};

// Query validation schemas
const queryValidation = {
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    sort: Joi.string().default('-createdAt'),
    search: Joi.string().trim()
  }),

  productFilter: Joi.object({
    category: Joi.string().valid('electronics', 'clothing', 'books', 'home', 'sports', 'toys', 'other'),
    minPrice: Joi.number().min(0),
    maxPrice: Joi.number().min(0),
    inStock: Joi.boolean(),
    brand: Joi.string().trim()
  }).concat(queryValidation.pagination)
};

module.exports = {
  userValidation,
  productValidation,
  queryValidation
};
