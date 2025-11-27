import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Marketplace API',
      version: '1.0.0',
      description: 'A comprehensive e-commerce marketplace API with authentication, product browsing, cart management, and order processing',
      contact: {
        name: 'API Support',
        email: 'support@marketplace.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'https://api.marketplace.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token obtained from /api/auth/login or /api/auth/register',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'User ID',
              example: 1,
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'user@example.com',
            },
            full_name: {
              type: 'string',
              description: 'User full name',
              example: 'John Doe',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation timestamp',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Product ID',
              example: 1,
            },
            name: {
              type: 'string',
              description: 'Product name',
              example: 'Wireless Headphones',
            },
            description: {
              type: 'string',
              description: 'Product description',
              example: 'High-quality Bluetooth headphones with noise cancellation',
            },
            price: {
              type: 'number',
              format: 'decimal',
              description: 'Product price',
              example: 149.99,
            },
            category: {
              type: 'string',
              description: 'Product category',
              example: 'Electronics',
            },
            stock: {
              type: 'integer',
              description: 'Available stock',
              example: 50,
            },
            image_url: {
              type: 'string',
              format: 'uri',
              description: 'Product image URL',
              example: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        CartItem: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Cart item ID',
              example: 1,
            },
            user_id: {
              type: 'integer',
              description: 'User ID',
              example: 1,
            },
            product_id: {
              type: 'integer',
              description: 'Product ID',
              example: 1,
            },
            quantity: {
              type: 'integer',
              description: 'Quantity of product',
              example: 2,
            },
            product: {
              $ref: '#/components/schemas/Product',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'Order ID',
              example: 1,
            },
            user_id: {
              type: 'integer',
              description: 'User ID',
              example: 1,
            },
            total_amount: {
              type: 'number',
              format: 'decimal',
              description: 'Total order amount',
              example: 299.98,
            },
            status: {
              type: 'string',
              description: 'Order status',
              example: 'completed',
              enum: ['pending', 'completed', 'cancelled'],
            },
            items: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/OrderItem',
              },
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        OrderItem: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            order_id: {
              type: 'integer',
              example: 1,
            },
            product_id: {
              type: 'integer',
              example: 1,
            },
            quantity: {
              type: 'integer',
              example: 2,
            },
            price: {
              type: 'number',
              format: 'decimal',
              example: 149.99,
            },
            product_name: {
              type: 'string',
              example: 'Wireless Headphones',
            },
            product_image_url: {
              type: 'string',
              format: 'uri',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message',
              example: 'Invalid credentials',
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication endpoints',
      },
      {
        name: 'Products',
        description: 'Product browsing and search',
      },
      {
        name: 'Cart',
        description: 'Shopping cart management (requires authentication)',
      },
      {
        name: 'Orders',
        description: 'Order processing and history (requires authentication)',
      },
    ],
  },
  apis: ['./src/routes/*.ts'], // Path to the API routes
};

export const swaggerSpec = swaggerJsdoc(options);
