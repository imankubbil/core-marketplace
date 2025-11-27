# Marketplace Backend

RESTful API backend untuk sistem marketplace e-commerce.

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT with bcryptjs
- **Testing**: Jest (80%+ coverage)

## Features

- User registration & login dengan secure password hashing
- Product browsing dengan filter (category, price range, sorting)
- Product search (<1s untuk 1000 queries)
- Shopping cart management
- Checkout dengan partial item selection
- Order history
- Performance monitoring
- 80%+ unit test coverage

## Prerequisites

- Node.js >= 14.x
- PostgreSQL >= 12.x
- npm atau yarn

## Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env dengan konfigurasi database Anda
```

## Database Setup

```bash
# Create database
createdb imajin_marketplace

# Run migrations
psql -d imajin_marketplace -f database/schema.sql
```

## Running the Application

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

Server akan berjalan di `http://localhost:3001`

## API Documentation

Interactive API documentation tersedia melalui **Swagger UI**:

- **Swagger UI**: http://localhost:3001/api-docs
- **OpenAPI JSON**: http://localhost:3001/api-docs.json
- **Health Check**: http://localhost:3001/health

Swagger UI menyediakan:
- Complete API reference dengan examples
- Interactive testing (Try it out!)
- Request/response schemas
- Authentication support (Bearer token)

### Cara Menggunakan Swagger UI:

1. Buka http://localhost:3001/api-docs di browser
2. Untuk protected endpoints:
   - Login/Register dulu untuk mendapatkan token
   - Click tombol "Authorize" (🔓) di kanan atas
   - Masukkan token dengan format: `Bearer <your-token>`
   - Click "Authorize" lalu "Close"
3. Sekarang bisa test semua endpoints dengan click "Try it out"

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login user

### Products

- `GET /api/products` - Get all products (dengan filter)
  - Query params: `category`, `minPrice`, `maxPrice`, `search`, `sortBy`, `limit`, `offset`
- `GET /api/products/search?q={term}` - Search products
- `GET /api/products/categories` - Get all categories
- `GET /api/products/:id` - Get product by ID

### Cart (Protected)

- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add product to cart
- `PUT /api/cart/:id` - Update cart item quantity
- `DELETE /api/cart/:id` - Remove item from cart
- `DELETE /api/cart` - Clear cart

### Orders (Protected)

- `POST /api/orders/checkout` - Checkout cart items
  - Body (optional): `{ cartItemIds: [1, 2, 3] }` untuk partial checkout
- `GET /api/orders` - Get order history
- `GET /api/orders/:id` - Get order by ID

## Performance Requirements

- ✅ Login: <1s
- ✅ Product search: <1s untuk queries <1000 items
- ✅ Password: Hashed dengan bcrypt (10 rounds)

## Project Structure

```
backend/
├── src/
│   ├── config/         # Database configuration
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Auth & other middlewares
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── types/          # TypeScript types
│   ├── __tests__/      # Integration tests
│   └── server.ts       # Application entry point
├── database/
│   └── schema.sql      # Database schema
└── package.json
```

## License

MIT
