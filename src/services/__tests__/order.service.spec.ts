import { OrderService } from '../order.service';
import { getClient, query } from '../../config/database';

jest.mock('../../config/database');

const mockedGetClient = getClient as jest.MockedFunction<typeof getClient>;
const mockedQuery = query as jest.MockedFunction<typeof query>;

describe('OrderService', () => {
  let orderService: OrderService;
  let mockClient: any;

  beforeEach(() => {
    orderService = new OrderService();
    jest.clearAllMocks();

    mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };

    mockedGetClient.mockResolvedValue(mockClient);
  });

  describe('checkout', () => {
    it('should create order from all cart items', async () => {
      const mockCartItems = [
        {
          id: 1,
          product_id: 1,
          quantity: 2,
          name: 'Product 1',
          price: '100.00',
          stock: 10,
          image_url: 'image.jpg',
        },
      ];

      const mockOrder = {
        id: 1,
        user_id: 1,
        total_amount: 200,
        status: 'completed',
      };

      mockClient.query
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: mockCartItems } as any)
        .mockResolvedValueOnce({ rows: [mockOrder] } as any)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] } as any)
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: [] } as any);

      const result = await orderService.checkout(1);

      expect(result.id).toBe(1);
      expect(result.items).toHaveLength(1);
      expect(mockClient.query).toHaveBeenCalledWith('BEGIN');
      expect(mockClient.query).toHaveBeenCalledWith('COMMIT');
    });

    it('should create order from selected cart items', async () => {
      const mockCartItems = [
        {
          id: 1,
          product_id: 1,
          quantity: 1,
          name: 'Product 1',
          price: '100.00',
          stock: 10,
          image_url: 'image.jpg',
        },
      ];

      const mockOrder = {
        id: 1,
        user_id: 1,
        total_amount: 100,
        status: 'completed',
      };

      mockClient.query
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: mockCartItems } as any)
        .mockResolvedValueOnce({ rows: [mockOrder] } as any)
        .mockResolvedValueOnce({ rows: [{ id: 1 }] } as any)
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: [] } as any);

      const result = await orderService.checkout(1, [1]);

      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('AND c.id = ANY($2)'),
        [1, [1]]
      );
      expect(result.id).toBe(1);
      expect(result.items).toHaveLength(1);
    });

    it('should rollback on insufficient stock', async () => {
      const mockCartItems = [
        {
          id: 1,
          product_id: 1,
          quantity: 10,
          name: 'Product 1',
          price: '100.00',
          stock: 5,
          image_url: 'image.jpg',
        },
      ];

      mockClient.query
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: mockCartItems } as any)
        .mockResolvedValueOnce({ rows: [] } as any);

      await expect(orderService.checkout(1)).rejects.toThrow('Insufficient stock for Product 1');
      expect(mockClient.query).toHaveBeenCalledWith('ROLLBACK');
    });

    it('should throw error if no items to checkout', async () => {
      mockClient.query
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: [] } as any);

      await expect(orderService.checkout(1)).rejects.toThrow('No items to checkout');
    });
  });

  describe('getOrderHistory', () => {
    it('should return order history with items', async () => {
      const mockOrders = [
        {
          id: 1,
          user_id: 1,
          total_amount: 200,
          status: 'completed',
        },
      ];

      const mockOrderItems = [
        {
          id: 1,
          order_id: 1,
          product_id: 1,
          quantity: 2,
          price: 100,
          product_name: 'Product 1',
          product_image_url: 'image.jpg',
        },
      ];

      mockedQuery
        .mockResolvedValueOnce({ rows: mockOrders } as any)
        .mockResolvedValueOnce({ rows: mockOrderItems } as any);

      const result = await orderService.getOrderHistory(1);

      expect(result).toHaveLength(1);
      expect(result[0].items).toHaveLength(1);
    });
  });

  describe('getOrderById', () => {
    it('should return order with items', async () => {
      const mockOrder = {
        id: 1,
        user_id: 1,
        total_amount: 200,
        status: 'completed',
      };

      const mockOrderItems = [
        {
          id: 1,
          product_name: 'Product 1',
        },
      ];

      mockedQuery
        .mockResolvedValueOnce({ rows: [mockOrder] } as any)
        .mockResolvedValueOnce({ rows: mockOrderItems } as any);

      const result = await orderService.getOrderById(1, 1);

      expect(result).toBeTruthy();
      expect(result!.id).toBe(1);
      expect(result!.items).toHaveLength(1);
    });

    it('should return null if order not found', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] } as any);

      const result = await orderService.getOrderById(1, 999);

      expect(result).toBeNull();
    });
  });
});
