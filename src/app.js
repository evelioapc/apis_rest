require('dotenv').config();
const Koa = require('koa');
const Router = require('koa-router');
const bodyParser = require('koa-bodyparser');
const cors = require('koa-cors');
const logger = require('koa-logger');
const helmet = require('koa-helmet');
const json = require('koa-json');
const mongoose = require('mongoose');

// Import routes
const userRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');

// Import middleware
const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/auth');

const app = new Koa();
const router = new Router();

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/koa-rest-api', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Global middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(logger()); // Request logging
app.use(json({ pretty: false, param: 'pretty' })); // JSON pretty printing
app.use(bodyParser({
  enableTypes: ['json', 'form'],
  jsonLimit: '10mb',
  formLimit: '10mb',
  textLimit: '10mb'
}));

// Error handling middleware
app.use(errorHandler);

// Health check endpoint
router.get('/health', (ctx) => {
  ctx.body = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  };
});

// API routes
router.use('/api/auth', authRoutes.routes());
router.use('/api/users', authMiddleware, userRoutes.routes());
router.use('/api/products', productRoutes.routes());

// Apply routes
app.use(router.routes());
app.use(router.allowedMethods());

// 404 handler
app.use(async (ctx) => {
  ctx.status = 404;
  ctx.body = {
    error: 'Not Found',
    message: 'The requested resource was not found',
    path: ctx.path
  };
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
