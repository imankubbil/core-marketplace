import request from 'supertest';
import express, { Application } from 'express';
import orderRoutes from '../order.routes';
import orderController from '../../controllers/order.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

jest.mock('../../controllers/order.controller');
jest.mock('../../middleware/auth.middleware');

const mockedOrderController = orderController as jest.Mocked<typeof orderController>;
const mockedAuthMiddleware = authMiddleware as jest.MockedFunction<typeof authMiddleware>;

describe('Order Routes', () => {
  let app: Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/orders', orderRoutes);
    jest.clearAllMocks();

    mockedAuthMiddleware.mockImplementation((req, res, next) => {
      (req as any).user = { userId: 1, email: 'test@example.com' };
      next();
    });

    mockedOrderController.checkout = jest.fn((req, res) => {
      res.status(201).json({ message: 'Order created successfully' });
    }) as any;

    mockedOrderController.getOrderHistory = jest.fn((req, res) => {
      res.status(200).json({ orders: [] });
    }) as any;

    mockedOrderController.getOrderById = jest.fn((req, res) => {
      res.status(200).json({ order: { id: 1 } });
    }) as any;
  });

  describe('POST /api/orders/checkout', () => {
    it('should call orderController.checkout', async () => {
      const response = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', 'Bearer token')
        .send({});

      expect(mockedOrderController.checkout).toHaveBeenCalled();
      expect(response.status).toBe(201);
    });

    it('should handle partial checkout', async () => {
      const response = await request(app)
        .post('/api/orders/checkout')
        .set('Authorization', 'Bearer token')
        .send({ cartItemIds: [1, 2] });

      expect(mockedOrderController.checkout).toHaveBeenCalled();
      expect(response.status).toBe(201);
    });
  });

  describe('GET /api/orders', () => {
    it('should call orderController.getOrderHistory', async () => {
      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', 'Bearer token');

      expect(mockedOrderController.getOrderHistory).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });

  describe('GET /api/orders/:id', () => {
    it('should call orderController.getOrderById', async () => {
      const response = await request(app)
        .get('/api/orders/1')
        .set('Authorization', 'Bearer token');

      expect(mockedOrderController.getOrderById).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });
});
