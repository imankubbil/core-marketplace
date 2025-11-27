import request from 'supertest';
import express, { Application } from 'express';
import productRoutes from '../product.routes';
import productController from '../../controllers/product.controller';

jest.mock('../../controllers/product.controller');

const mockedProductController = productController as jest.Mocked<typeof productController>;

describe('Product Routes', () => {
  let app: Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/products', productRoutes);
    jest.clearAllMocks();

    mockedProductController.getProducts = jest.fn((req, res) => {
      res.status(200).json({ products: [], total: 0 });
    }) as any;

    mockedProductController.getProductById = jest.fn((req, res) => {
      res.status(200).json({ id: 1, name: 'Product' });
    }) as any;

    mockedProductController.searchProducts = jest.fn((req, res) => {
      res.status(200).json({ products: [] });
    }) as any;

    mockedProductController.getCategories = jest.fn((req, res) => {
      res.status(200).json({ categories: [] });
    }) as any;
  });

  describe('GET /api/products', () => {
    it('should call productController.getProducts', async () => {
      const response = await request(app).get('/api/products');

      expect(mockedProductController.getProducts).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });

    it('should handle query parameters', async () => {
      await request(app)
        .get('/api/products')
        .query({ category: 'electronics', minPrice: '100' });

      expect(mockedProductController.getProducts).toHaveBeenCalled();
    });
  });

  describe('GET /api/products/:id', () => {
    it('should call productController.getProductById', async () => {
      const response = await request(app).get('/api/products/1');

      expect(mockedProductController.getProductById).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });

  describe('GET /api/products/search', () => {
    it('should call productController.searchProducts', async () => {
      const response = await request(app)
        .get('/api/products/search')
        .query({ q: 'laptop' });

      expect(mockedProductController.searchProducts).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });

  describe('GET /api/products/categories', () => {
    it('should call productController.getCategories', async () => {
      const response = await request(app).get('/api/products/categories');

      expect(mockedProductController.getCategories).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });
});
