import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { OrderController } from '../order.controller';
import orderService from '../../services/order.service';

jest.mock('../../services/order.service');

const mockedOrderService = orderService as jest.Mocked<typeof orderService>;

describe('OrderController', () => {
  let orderController: OrderController;
  let req: Partial<AuthRequest>;
  let res: Partial<Response>;

  beforeEach(() => {
    orderController = new OrderController();
    req = {
      user: { userId: 1, email: 'test@example.com' },
      body: {},
      params: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe('checkout', () => {
    it('should checkout cart successfully', async () => {
      const mockOrder = {
        id: 1,
        user_id: 1,
        total_amount: 200,
        status: 'completed',
        items: [
          { id: 1, product_name: 'Product 1', quantity: 2, price: 100 },
        ],
      };

      mockedOrderService.checkout.mockResolvedValue(mockOrder as any);

      await orderController.checkout(req as AuthRequest, res as Response);

      expect(mockedOrderService.checkout).toHaveBeenCalledWith(1, undefined);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Order created successfully',
        order: mockOrder,
      });
    });

    it('should checkout with selected cart items', async () => {
      req.body = { cartItemIds: [1, 2] };

      const mockOrder = {
        id: 1,
        user_id: 1,
        total_amount: 100,
        status: 'completed',
        items: [{ id: 1, product_name: 'Product 1', quantity: 1, price: 100 }],
      };

      mockedOrderService.checkout.mockResolvedValue(mockOrder as any);

      await orderController.checkout(req as AuthRequest, res as Response);

      expect(mockedOrderService.checkout).toHaveBeenCalledWith(1, [1, 2]);
      expect(res.status).toHaveBeenCalledWith(201);
    });

    it('should return 400 if no items to checkout', async () => {
      mockedOrderService.checkout.mockRejectedValue(new Error('No items to checkout'));

      await orderController.checkout(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'No items to checkout' });
    });

    it('should return 400 for insufficient stock', async () => {
      mockedOrderService.checkout.mockRejectedValue(
        new Error('Insufficient stock for Product 1')
      );

      await orderController.checkout(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Insufficient stock for Product 1',
      });
    });

    it('should handle errors', async () => {
      mockedOrderService.checkout.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await orderController.checkout(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('getOrderHistory', () => {
    it('should get order history successfully', async () => {
      const mockOrders = [
        {
          id: 1,
          user_id: 1,
          total_amount: 200,
          status: 'completed',
          items: [{ id: 1, product_name: 'Product 1' }],
        },
        {
          id: 2,
          user_id: 1,
          total_amount: 100,
          status: 'completed',
          items: [{ id: 2, product_name: 'Product 2' }],
        },
      ];

      mockedOrderService.getOrderHistory.mockResolvedValue(mockOrders as any);

      await orderController.getOrderHistory(req as AuthRequest, res as Response);

      expect(mockedOrderService.getOrderHistory).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ orders: mockOrders });
    });

    it('should handle errors', async () => {
      mockedOrderService.getOrderHistory.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await orderController.getOrderHistory(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('getOrderById', () => {
    it('should get order by ID successfully', async () => {
      req.params = { id: '1' };

      const mockOrder = {
        id: 1,
        user_id: 1,
        total_amount: 200,
        status: 'completed',
        items: [{ id: 1, product_name: 'Product 1' }],
      };

      mockedOrderService.getOrderById.mockResolvedValue(mockOrder as any);

      await orderController.getOrderById(req as AuthRequest, res as Response);

      expect(mockedOrderService.getOrderById).toHaveBeenCalledWith(1, 1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ order: mockOrder });
    });

    it('should return 400 for invalid order ID', async () => {
      req.params = { id: 'invalid' };

      await orderController.getOrderById(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid order ID' });
      expect(mockedOrderService.getOrderById).not.toHaveBeenCalled();
    });

    it('should return 404 if order not found', async () => {
      req.params = { id: '999' };

      mockedOrderService.getOrderById.mockResolvedValue(null);

      await orderController.getOrderById(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Order not found' });
    });

    it('should handle errors', async () => {
      req.params = { id: '1' };

      mockedOrderService.getOrderById.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await orderController.getOrderById(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });
});
