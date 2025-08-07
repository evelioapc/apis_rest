# Koa REST API

A complete REST API built with Koa.js, MongoDB, and JWT authentication.

## Features

- ✅ **Koa.js Framework** - Modern Node.js web framework
- ✅ **MongoDB Integration** - NoSQL database with Mongoose ODM
- ✅ **JWT Authentication** - Secure user authentication
- ✅ **Input Validation** - Request validation with Joi
- ✅ **Error Handling** - Comprehensive error management
- ✅ **Security Middleware** - CORS, Helmet, and more
- ✅ **User Management** - Registration, login, profile management
- ✅ **Product CRUD** - Complete product management system
- ✅ **Search & Filtering** - Advanced product search and filtering
- ✅ **Pagination** - Efficient data pagination
- ✅ **Role-based Access** - Admin and user roles
- ✅ **API Documentation** - Comprehensive endpoint documentation
- ✅ **Testing** - Unit and integration tests with Jest

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd koa-rest-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/koa-rest-api
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=24h
   ```

4. **Start the server**
   ```bash
   # Development mode with auto-restart
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Verify installation**
   ```bash
   curl http://localhost:3000/health
   ```

## API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | User login | Public |
| POST | `/api/auth/refresh` | Refresh JWT token | Private |
| POST | `/api/auth/logout` | User logout | Private |

### Users

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/users/profile` | Get current user profile | Private |
| PUT | `/api/users/profile` | Update current user profile | Private |
| GET | `/api/users` | Get all users | Admin |
| GET | `/api/users/:id` | Get user by ID | Admin/Owner |
| PUT | `/api/users/:id` | Update user by ID | Admin |
| DELETE | `/api/users/:id` | Delete user by ID | Admin |

### Products

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/products` | Get all products (with filters) | Public |
| GET | `/api/products/:id` | Get product by ID | Public |
| POST | `/api/products` | Create new product | Private |
| PUT | `/api/products/:id` | Update product | Private (Owner/Admin) |
| DELETE | `/api/products/:id` | Delete product | Private (Owner/Admin) |
| PATCH | `/api/products/:id/stock` | Update product stock | Private (Owner/Admin) |
| GET | `/api/products/categories` | Get all categories | Public |
| GET | `/api/products/search` | Search products | Public |

### Health Check

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/health` | Server health status | Public |

## Request/Response Examples

### User Registration

**Request:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f123abc456def789012345",
    "username": "johndoe",
    "email": "john@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "user"
  }
}
```

### User Login

**Request:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### Create Product

**Request:**
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Smartphone X",
    "description": "Latest smartphone with advanced features",
    "price": 699.99,
    "category": "electronics",
    "brand": "TechBrand",
    "sku": "PHONE-X-001",
    "stock": 50,
    "images": [
      {
        "url": "https://example.com/phone1.jpg",
        "alt": "Smartphone X front view"
      }
    ],
    "specifications": {
      "screen": "6.1 inch OLED",
      "storage": "128GB",
      "ram": "8GB"
    },
    "tags": ["smartphone", "mobile", "electronics"]
  }'
```

### Get Products with Filters

**Request:**
```bash
curl "http://localhost:3000/api/products?category=electronics&minPrice=100&maxPrice=1000&page=1&limit=10&sort=price"
```

## Project Structure

```
koa-rest-api/
├── src/
│   ├── app.js                 # Main application file
│   ├── config/
│   │   └── database.js        # Database configuration
│   ├── middleware/
│   │   ├── auth.js           # JWT authentication middleware
│   │   └── errorHandler.js   # Global error handler
│   ├── models/
│   │   ├── User.js           # User model
│   │   └── Product.js        # Product model
│   ├── routes/
│   │   ├── auth.js           # Authentication routes
│   │   ├── users.js          # User routes
│   │   └── products.js       # Product routes
│   ├── utils/
│   │   └── helpers.js        # Utility functions
│   └── validation/
│       └── schemas.js        # Joi validation schemas
├── tests/
│   ├── setup.js              # Test configuration
│   ├── app.test.js           # Application tests
│   └── auth.test.js          # Authentication tests
├── .env                      # Environment variables
├── .env.example              # Environment template
├── package.json              # Dependencies and scripts
├── jest.config.js            # Jest configuration
└── README.md                 # This file
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/koa-rest-api` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | Token expiration time | `24h` |

## Testing

Run tests with:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

## Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - Bcrypt password hashing
- **Input Validation** - Joi schema validation
- **CORS Protection** - Cross-origin resource sharing
- **Helmet Security** - Security headers
- **Error Handling** - Secure error responses
- **Rate Limiting** - API rate limiting (configurable)

## API Features

### Product Management
- CRUD operations for products
- Advanced search and filtering
- Category management
- Stock management
- Image and specification support
- Rating system ready

### User Management
- User registration and authentication
- Profile management
- Role-based access control
- Admin user management

### Data Features
- Pagination for large datasets
- Sorting and filtering
- Text search capabilities
- Data validation
- Error handling

## Development

### Adding New Routes

1. Create route file in `src/routes/`
2. Add validation schemas in `src/validation/schemas.js`
3. Register routes in `src/app.js`
4. Add tests in `tests/`

### Adding New Models

1. Create model file in `src/models/`
2. Define schema with validation
3. Add indexes for performance
4. Export model

### Running in Development

```bash
# Install nodemon globally (optional)
npm install -g nodemon

# Start development server
npm run dev

# Server will restart automatically on file changes
```

## Deployment

### Production Setup

1. Set environment variables
2. Install production dependencies
3. Start with PM2 or similar process manager

```bash
# Production installation
npm ci --only=production

# Start with PM2
pm2 start src/app.js --name "koa-api"
```

### Docker (Optional)

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src/ ./src/
EXPOSE 3000
CMD ["node", "src/app.js"]
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

