const Router = require('koa-router');
const Product = require('../models/Product');
const { productValidation, queryValidation } = require('../validation/schemas');
const authMiddleware = require('../middleware/auth');

const router = new Router();

/**
 * @route GET /api/products
 * @desc Get all products with filtering and pagination
 * @access Public
 */
router.get('/', async (ctx) => {
  try {
    // Validate query parameters
    const { error, value } = queryValidation.productFilter.validate(ctx.query);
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

    const { page, limit, sort, search, category, minPrice, maxPrice, inStock, brand } = value;
    const skip = (page - 1) * limit;

    // Build query
    let query = { isActive: true };

    // Search filter
    if (search) {
      query.$text = { $search: search };
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    // Price range filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = minPrice;
      if (maxPrice !== undefined) query.price.$lte = maxPrice;
    }

    // Stock filter
    if (inStock !== undefined) {
      query.stock = inStock ? { $gt: 0 } : 0;
    }

    // Brand filter
    if (brand) {
      query.brand = { $regex: brand, $options: 'i' };
    }

    // Get products with pagination
    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('createdBy', 'username firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    ctx.body = {
      products: products.map(product => ({
        id: product._id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        brand: product.brand,
        sku: product.sku,
        stock: product.stock,
        stockStatus: product.stockStatus,
        images: product.images,
        specifications: product.specifications,
        rating: product.rating,
        tags: product.tags,
        weight: product.weight,
        dimensions: product.dimensions,
        isActive: product.isActive,
        createdBy: product.createdBy,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      })),
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts: total,
        hasNextPage,
        hasPrevPage,
        limit
      },
      filters: {
        category,
        minPrice,
        maxPrice,
        inStock,
        brand,
        search
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route GET /api/products/:id
 * @desc Get product by ID
 * @access Public
 */
router.get('/:id', async (ctx) => {
  try {
    const product = await Product.findById(ctx.params.id)
      .populate('createdBy', 'username firstName lastName');
    
    if (!product) {
      ctx.status = 404;
      ctx.body = {
        error: 'Product not found',
        message: 'Product with the specified ID was not found'
      };
      return;
    }

    ctx.body = {
      product: {
        id: product._id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        brand: product.brand,
        sku: product.sku,
        stock: product.stock,
        stockStatus: product.stockStatus,
        images: product.images,
        specifications: product.specifications,
        rating: product.rating,
        tags: product.tags,
        weight: product.weight,
        dimensions: product.dimensions,
        isActive: product.isActive,
        createdBy: product.createdBy,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route POST /api/products
 * @desc Create a new product
 * @access Private
 */
router.post('/', authMiddleware, async (ctx) => {
  try {
    // Validate request body
    const { error, value } = productValidation.create.validate(ctx.request.body);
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

    // Check if SKU already exists
    const existingProduct = await Product.findOne({ sku: value.sku });
    if (existingProduct) {
      ctx.status = 409;
      ctx.body = {
        error: 'Duplicate SKU',
        message: 'A product with this SKU already exists'
      };
      return;
    }

    // Create new product
    const product = new Product({
      ...value,
      createdBy: ctx.state.user._id
    });

    await product.save();
    await product.populate('createdBy', 'username firstName lastName');

    ctx.status = 201;
    ctx.body = {
      message: 'Product created successfully',
      product: {
        id: product._id,
        name: product.name,
        description: product.description,
        price: product.price,
        category: product.category,
        brand: product.brand,
        sku: product.sku,
        stock: product.stock,
        stockStatus: product.stockStatus,
        images: product.images,
        specifications: product.specifications,
        rating: product.rating,
        tags: product.tags,
        weight: product.weight,
        dimensions: product.dimensions,
        isActive: product.isActive,
        createdBy: product.createdBy,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route PUT /api/products/:id
 * @desc Update product by ID
 * @access Private
 */
router.put('/:id', authMiddleware, async (ctx) => {
  try {
    // Validate request body
    const { error, value } = productValidation.update.validate(ctx.request.body);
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

    const productId = ctx.params.id;

    // Check if product exists and user has permission
    const existingProduct = await Product.findById(productId);
    if (!existingProduct) {
      ctx.status = 404;
      ctx.body = {
        error: 'Product not found',
        message: 'Product with the specified ID was not found'
      };
      return;
    }

    // Check permissions (owner or admin)
    if (existingProduct.createdBy.toString() !== ctx.state.user._id.toString() && 
        ctx.state.user.role !== 'admin') {
      ctx.status = 403;
      ctx.body = {
        error: 'Access denied',
        message: 'You can only update your own products'
      };
      return;
    }

    // Check if SKU is being updated and already exists
    if (value.sku && value.sku !== existingProduct.sku) {
      const duplicateSKU = await Product.findOne({ 
        sku: value.sku, 
        _id: { $ne: productId } 
      });
      if (duplicateSKU) {
        ctx.status = 409;
        ctx.body = {
          error: 'Duplicate SKU',
          message: 'A product with this SKU already exists'
        };
        return;
      }
    }

    // Update product
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      value,
      { new: true, runValidators: true }
    ).populate('createdBy', 'username firstName lastName');

    ctx.body = {
      message: 'Product updated successfully',
      product: {
        id: updatedProduct._id,
        name: updatedProduct.name,
        description: updatedProduct.description,
        price: updatedProduct.price,
        category: updatedProduct.category,
        brand: updatedProduct.brand,
        sku: updatedProduct.sku,
        stock: updatedProduct.stock,
        stockStatus: updatedProduct.stockStatus,
        images: updatedProduct.images,
        specifications: updatedProduct.specifications,
        rating: updatedProduct.rating,
        tags: updatedProduct.tags,
        weight: updatedProduct.weight,
        dimensions: updatedProduct.dimensions,
        isActive: updatedProduct.isActive,
        createdBy: updatedProduct.createdBy,
        createdAt: updatedProduct.createdAt,
        updatedAt: updatedProduct.updatedAt
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route DELETE /api/products/:id
 * @desc Delete product by ID
 * @access Private
 */
router.delete('/:id', authMiddleware, async (ctx) => {
  try {
    const productId = ctx.params.id;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      ctx.status = 404;
      ctx.body = {
        error: 'Product not found',
        message: 'Product with the specified ID was not found'
      };
      return;
    }

    // Check permissions (owner or admin)
    if (product.createdBy.toString() !== ctx.state.user._id.toString() && 
        ctx.state.user.role !== 'admin') {
      ctx.status = 403;
      ctx.body = {
        error: 'Access denied',
        message: 'You can only delete your own products'
      };
      return;
    }

    await Product.findByIdAndDelete(productId);

    ctx.body = {
      message: 'Product deleted successfully',
      deletedProduct: {
        id: product._id,
        name: product.name,
        sku: product.sku
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route PATCH /api/products/:id/stock
 * @desc Update product stock
 * @access Private
 */
router.patch('/:id/stock', authMiddleware, async (ctx) => {
  try {
    const { quantity, operation = 'subtract' } = ctx.request.body;

    if (!quantity || quantity <= 0) {
      ctx.status = 400;
      ctx.body = {
        error: 'Invalid quantity',
        message: 'Quantity must be a positive number'
      };
      return;
    }

    if (!['add', 'subtract', 'set'].includes(operation)) {
      ctx.status = 400;
      ctx.body = {
        error: 'Invalid operation',
        message: 'Operation must be one of: add, subtract, set'
      };
      return;
    }

    const productId = ctx.params.id;
    const product = await Product.findById(productId);

    if (!product) {
      ctx.status = 404;
      ctx.body = {
        error: 'Product not found',
        message: 'Product with the specified ID was not found'
      };
      return;
    }

    // Check permissions (owner or admin)
    if (product.createdBy.toString() !== ctx.state.user._id.toString() && 
        ctx.state.user.role !== 'admin') {
      ctx.status = 403;
      ctx.body = {
        error: 'Access denied',
        message: 'You can only update your own products'
      };
      return;
    }

    // Update stock based on operation
    let newStock;
    switch (operation) {
      case 'add':
        newStock = product.stock + quantity;
        break;
      case 'subtract':
        newStock = Math.max(0, product.stock - quantity);
        break;
      case 'set':
        newStock = quantity;
        break;
    }

    product.stock = newStock;
    await product.save();

    ctx.body = {
      message: 'Stock updated successfully',
      product: {
        id: product._id,
        name: product.name,
        sku: product.sku,
        stock: product.stock,
        stockStatus: product.stockStatus,
        previousStock: operation === 'set' ? null : (
          operation === 'add' ? product.stock - quantity : product.stock + quantity
        )
      }
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route GET /api/products/categories
 * @desc Get all product categories
 * @access Public
 */
router.get('/categories', async (ctx) => {
  try {
    const categories = await Product.distinct('category');
    
    ctx.body = {
      categories: categories.sort()
    };
  } catch (error) {
    throw error;
  }
});

/**
 * @route GET /api/products/search
 * @desc Search products by name, description, or tags
 * @access Public
 */
router.get('/search', async (ctx) => {
  try {
    const { q, limit = 10 } = ctx.query;

    if (!q || q.trim().length < 2) {
      ctx.status = 400;
      ctx.body = {
        error: 'Invalid search query',
        message: 'Search query must be at least 2 characters long'
      };
      return;
    }

    const products = await Product.find({
      isActive: true,
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } },
        { brand: { $regex: q, $options: 'i' } }
      ]
    })
    .select('name description price category brand sku images rating')
    .limit(parseInt(limit))
    .sort({ rating: -1, createdAt: -1 });

    ctx.body = {
      query: q,
      results: products.length,
      products: products.map(product => ({
        id: product._id,
        name: product.name,
        description: product.description.substring(0, 100) + '...',
        price: product.price,
        category: product.category,
        brand: product.brand,
        sku: product.sku,
        image: product.images[0]?.url || null,
        rating: product.rating
      }))
    };
  } catch (error) {
    throw error;
  }
});

module.exports = router;
