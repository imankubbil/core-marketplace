import { ProductService } from '../product.service';
import { query } from '../../config/database';

jest.mock('../../config/database');

const mockedQuery = query as jest.MockedFunction<typeof query>;

describe('ProductService', () => {
  let productService: ProductService;

  beforeEach(() => {
    productService = new ProductService();
    jest.clearAllMocks();
  });

  describe('getProducts', () => {
    it('should get products with default parameters', async () => {
      const mockProducts = [
        { id: 1, name: 'Product 1', price: 100 },
        { id: 2, name: 'Product 2', price: 200 },
      ];

      mockedQuery
        .mockResolvedValueOnce({ rows: [{ total: 2 }] } as any)
        .mockResolvedValueOnce({ rows: mockProducts } as any);

      const result = await productService.getProducts();

      expect(result.products).toEqual(mockProducts);
      expect(result.total).toBe(2);
    });

    it('should filter products by category', async () => {
      mockedQuery
        .mockResolvedValueOnce({ rows: [{ total: 1 }] } as any)
        .mockResolvedValueOnce({ rows: [{ id: 1, category: 'Electronics' }] } as any);

      const result = await productService.getProducts({ category: 'Electronics' });

      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('WHERE category = $1'),
        expect.arrayContaining(['Electronics'])
      );
    });

    it('should filter products by price range', async () => {
      mockedQuery
        .mockResolvedValueOnce({ rows: [{ total: 1 }] } as any)
        .mockResolvedValueOnce({ rows: [{ id: 1, price: 150 }] } as any);

      await productService.getProducts({ minPrice: 100, maxPrice: 200 });

      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('price >= $1 AND price <= $2'),
        expect.arrayContaining([100, 200])
      );
    });

    it('should sort products by newest', async () => {
      mockedQuery
        .mockResolvedValueOnce({ rows: [{ total: 1 }] } as any)
        .mockResolvedValueOnce({ rows: [] } as any);

      await productService.getProducts({ sortBy: 'newest' });

      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY created_at DESC'),
        expect.any(Array)
      );
    });

    it('should sort products by price ascending', async () => {
      mockedQuery
        .mockResolvedValueOnce({ rows: [{ total: 1 }] } as any)
        .mockResolvedValueOnce({ rows: [] } as any);

      await productService.getProducts({ sortBy: 'price_asc' });

      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY price ASC'),
        expect.any(Array)
      );
    });
  });

  describe('getProductById', () => {
    it('should return product when found', async () => {
      const mockProduct = { id: 1, name: 'Product 1', price: 100 };
      mockedQuery.mockResolvedValueOnce({ rows: [mockProduct] } as any);

      const result = await productService.getProductById(1);

      expect(result).toEqual(mockProduct);
    });

    it('should return null when product not found', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] } as any);

      const result = await productService.getProductById(999);

      expect(result).toBeNull();
    });
  });

  describe('searchProducts', () => {
    it('should search products by term', async () => {
      const mockProducts = [
        { id: 1, name: 'Laptop', description: 'Gaming laptop' },
      ];

      mockedQuery.mockResolvedValueOnce({ rows: mockProducts } as any);

      const result = await productService.searchProducts('laptop');

      expect(result).toEqual(mockProducts);
      expect(mockedQuery).toHaveBeenCalledWith(
        expect.stringContaining('ILIKE'),
        expect.arrayContaining(['%laptop%'])
      );
    });
  });

  describe('getCategories', () => {
    it('should return all unique categories', async () => {
      const mockCategories = [
        { category: 'Electronics' },
        { category: 'Sports' },
      ];

      mockedQuery.mockResolvedValueOnce({ rows: mockCategories } as any);

      const result = await productService.getCategories();

      expect(result).toEqual(['Electronics', 'Sports']);
    });
  });
});
