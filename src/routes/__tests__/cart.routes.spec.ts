import request from 'supertest';
import express, { Application } from 'express';
import cartRoutes from '../cart.routes';
import cartController from '../../controllers/cart.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

jest.mock('../../controllers/cart.controller');
jest.mock('../../middleware/auth.middleware');

const mockedCartController = cartController as jest.Mocked<typeof cartController>;
const mockedAuthMiddleware = authMiddleware as jest.MockedFunction<typeof authMiddleware>;

describe('Cart Routes', () => {
  let app: Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/cart', cartRoutes);
    jest.clearAllMocks();

    mockedAuthMiddleware.mockImplementation((req, res, next) => {
      (req as any).user = { userId: 1, email: 'test@example.com' };
      next();
    });

    mockedCartController.getCart = jest.fn((req, res) => {
      res.status(200).json({ cartItems: [] });
    }) as any;

    mockedCartController.addToCart = jest.fn((req, res) => {
      res.status(201).json({ message: 'Product added to cart' });
    }) as any;

    mockedCartController.updateCartItem = jest.fn((req, res) => {
      res.status(200).json({ message: 'Cart item updated' });
    }) as any;

    mockedCartController.removeFromCart = jest.fn((req, res) => {
      res.status(200).json({ message: 'Item removed from cart' });
    }) as any;

    mockedCartController.clearCart = jest.fn((req, res) => {
      res.status(200).json({ message: 'Cart cleared' });
    }) as any;
  });

  describe('GET /api/cart', () => {
    it('should call cartController.getCart', async () => {
      const response = await request(app)
        .get('/api/cart')
        .set('Authorization', 'Bearer token');

      expect(mockedCartController.getCart).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });

  describe('POST /api/cart', () => {
    it('should call cartController.addToCart', async () => {
      const response = await request(app)
        .post('/api/cart')
        .set('Authorization', 'Bearer token')
        .send({ productId: 1, quantity: 2 });

      expect(mockedCartController.addToCart).toHaveBeenCalled();
      expect(response.status).toBe(201);
    });
  });

  describe('PUT /api/cart/:id', () => {
    it('should call cartController.updateCartItem', async () => {
      const response = await request(app)
        .put('/api/cart/1')
        .set('Authorization', 'Bearer token')
        .send({ quantity: 3 });

      expect(mockedCartController.updateCartItem).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /api/cart/:id', () => {
    it('should call cartController.removeFromCart', async () => {
      const response = await request(app)
        .delete('/api/cart/1')
        .set('Authorization', 'Bearer token');

      expect(mockedCartController.removeFromCart).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /api/cart', () => {
    it('should call cartController.clearCart', async () => {
      const response = await request(app)
        .delete('/api/cart')
        .set('Authorization', 'Bearer token');

      expect(mockedCartController.clearCart).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });
});
