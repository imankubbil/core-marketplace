import { Request, Response } from 'express';
import { ProductController } from '../product.controller';
import productService from '../../services/product.service';

jest.mock('../../services/product.service');

const mockedProductService = productService as jest.Mocked<typeof productService>;

describe('ProductController', () => {
  let productController: ProductController;
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    productController = new ProductController();
    req = {
      query: {},
      params: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe('getProducts', () => {
    it('should get products with filters', async () => {
      req.query = {
        category: 'electronics',
        minPrice: '100',
        maxPrice: '500',
        search: 'laptop',
        sortBy: 'price_asc',
        limit: '10',
        offset: '0',
      };

      const mockResult = {
        products: [{ id: 1, name: 'Laptop' }],
        total: 1,
      };

      mockedProductService.getProducts.mockResolvedValue(mockResult as any);

      await productController.getProducts(req as Request, res as Response);

      expect(mockedProductService.getProducts).toHaveBeenCalledWith({
        category: 'electronics',
        minPrice: 100,
        maxPrice: 500,
        search: 'laptop',
        sortBy: 'price_asc',
        limit: 10,
        offset: 0,
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should handle products without filters', async () => {
      const mockResult = {
        products: [{ id: 1, name: 'Product 1' }],
        total: 1,
      };

      mockedProductService.getProducts.mockResolvedValue(mockResult as any);

      await productController.getProducts(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockResult);
    });

    it('should handle errors', async () => {
      mockedProductService.getProducts.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await productController.getProducts(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('getProductById', () => {
    it('should get product by valid ID', async () => {
      req.params = { id: '1' };

      const mockProduct = { id: 1, name: 'Product 1', price: 100 };
      mockedProductService.getProductById.mockResolvedValue(mockProduct as any);

      await productController.getProductById(req as Request, res as Response);

      expect(mockedProductService.getProductById).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockProduct);
    });

    it('should return 400 for invalid ID', async () => {
      req.params = { id: 'invalid' };

      await productController.getProductById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid product ID' });
      expect(mockedProductService.getProductById).not.toHaveBeenCalled();
    });

    it('should return 404 if product not found', async () => {
      req.params = { id: '999' };

      mockedProductService.getProductById.mockResolvedValue(null);

      await productController.getProductById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Product not found' });
    });

    it('should handle errors', async () => {
      req.params = { id: '1' };

      mockedProductService.getProductById.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await productController.getProductById(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('searchProducts', () => {
    it('should search products successfully', async () => {
      req.query = { q: 'laptop' };

      const mockProducts = [{ id: 1, name: 'Laptop' }];
      mockedProductService.searchProducts.mockResolvedValue(mockProducts as any);

      await productController.searchProducts(req as Request, res as Response);

      expect(mockedProductService.searchProducts).toHaveBeenCalledWith('laptop');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ products: mockProducts });
    });

    it('should return 400 if query is missing', async () => {
      req.query = {};

      await productController.searchProducts(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Search query is required' });
      expect(mockedProductService.searchProducts).not.toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      req.query = { q: 'laptop' };

      mockedProductService.searchProducts.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await productController.searchProducts(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('getCategories', () => {
    it('should get all categories successfully', async () => {
      const mockCategories = ['electronics', 'clothing', 'books'];
      mockedProductService.getCategories.mockResolvedValue(mockCategories);

      await productController.getCategories(req as Request, res as Response);

      expect(mockedProductService.getCategories).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ categories: mockCategories });
    });

    it('should handle errors', async () => {
      mockedProductService.getCategories.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await productController.getCategories(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });
});
