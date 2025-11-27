import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.middleware';
import { CartController } from '../cart.controller';
import cartService from '../../services/cart.service';

jest.mock('../../services/cart.service');

const mockedCartService = cartService as jest.Mocked<typeof cartService>;

describe('CartController', () => {
  let cartController: CartController;
  let req: Partial<AuthRequest>;
  let res: Partial<Response>;

  beforeEach(() => {
    cartController = new CartController();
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

  describe('getCart', () => {
    it('should get cart items successfully', async () => {
      const mockCartItems = [
        {
          id: 1,
          user_id: 1,
          product_id: 1,
          quantity: 2,
          created_at: new Date(),
          updated_at: new Date(),
          product: {
            id: 1,
            name: 'Product 1',
            price: 100,
            stock: 10,
          }
        },
      ];

      mockedCartService.getCartItems.mockResolvedValue(mockCartItems as any);

      await cartController.getCart(req as AuthRequest, res as Response);

      expect(mockedCartService.getCartItems).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ cartItems: mockCartItems });
    });

    it('should handle errors', async () => {
      mockedCartService.getCartItems.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await cartController.getCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('addToCart', () => {
    it('should add product to cart successfully', async () => {
      req.body = { productId: 1, quantity: 2 };

      const mockCartItem = {
        id: 1,
        user_id: 1,
        product_id: 1,
        quantity: 2,
        created_at: new Date(),
        updated_at: new Date(),
      };
      mockedCartService.addToCart.mockResolvedValue(mockCartItem);

      await cartController.addToCart(req as AuthRequest, res as Response);

      expect(mockedCartService.addToCart).toHaveBeenCalledWith(1, 1, 2);
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Product added to cart',
        cartItem: mockCartItem,
      });
    });

    it('should use default quantity of 1 if not provided', async () => {
      req.body = { productId: 1 };

      const mockCartItem = {
        id: 1,
        user_id: 1,
        product_id: 1,
        quantity: 1,
        created_at: new Date(),
        updated_at: new Date(),
      };
      mockedCartService.addToCart.mockResolvedValue(mockCartItem);

      await cartController.addToCart(req as AuthRequest, res as Response);

      expect(mockedCartService.addToCart).toHaveBeenCalledWith(1, 1, 1);
    });

    it('should return 400 if productId is missing', async () => {
      req.body = { quantity: 2 };

      await cartController.addToCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Product ID is required' });
      expect(mockedCartService.addToCart).not.toHaveBeenCalled();
    });

    it('should return 400 if quantity <= 0', async () => {
      req.body = { productId: 1, quantity: -1 };

      await cartController.addToCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Quantity must be greater than 0' });
    });

    it('should return 404 if product not found', async () => {
      req.body = { productId: 999, quantity: 1 };

      mockedCartService.addToCart.mockRejectedValue(new Error('Product not found'));

      await cartController.addToCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Product not found' });
    });

    it('should return 400 for insufficient stock', async () => {
      req.body = { productId: 1, quantity: 100 };

      mockedCartService.addToCart.mockRejectedValue(new Error('Insufficient stock'));

      await cartController.addToCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Insufficient stock' });
    });

    it('should handle errors', async () => {
      req.body = { productId: 1, quantity: 1 };

      mockedCartService.addToCart.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await cartController.addToCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('updateCartItem', () => {
    it('should update cart item successfully', async () => {
      req.params = { id: '1' };
      req.body = { quantity: 3 };

      const mockCartItem = {
        id: 1,
        user_id: 1,
        product_id: 1,
        quantity: 3,
        created_at: new Date(),
        updated_at: new Date(),
      };
      mockedCartService.updateCartItem.mockResolvedValue(mockCartItem);

      await cartController.updateCartItem(req as AuthRequest, res as Response);

      expect(mockedCartService.updateCartItem).toHaveBeenCalledWith(1, 1, 3);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Cart item updated',
        cartItem: mockCartItem,
      });
    });

    it('should return 400 for invalid cart item ID', async () => {
      req.params = { id: 'invalid' };
      req.body = { quantity: 3 };

      await cartController.updateCartItem(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid cart item ID' });
      expect(mockedCartService.updateCartItem).not.toHaveBeenCalled();
    });

    it('should return 400 if quantity is missing', async () => {
      req.params = { id: '1' };
      req.body = {};

      await cartController.updateCartItem(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Valid quantity is required' });
    });

    it('should return 400 if quantity <= 0', async () => {
      req.params = { id: '1' };
      req.body = { quantity: 0 };

      await cartController.updateCartItem(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Valid quantity is required' });
    });

    it('should return 404 if cart item not found', async () => {
      req.params = { id: '999' };
      req.body = { quantity: 1 };

      mockedCartService.updateCartItem.mockRejectedValue(new Error('Cart item not found'));

      await cartController.updateCartItem(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Cart item not found' });
    });

    it('should return 400 for insufficient stock', async () => {
      req.params = { id: '1' };
      req.body = { quantity: 100 };

      mockedCartService.updateCartItem.mockRejectedValue(new Error('Insufficient stock'));

      await cartController.updateCartItem(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Insufficient stock' });
    });

    it('should handle errors', async () => {
      req.params = { id: '1' };
      req.body = { quantity: 2 };

      mockedCartService.updateCartItem.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await cartController.updateCartItem(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('removeFromCart', () => {
    it('should remove item from cart successfully', async () => {
      req.params = { id: '1' };

      mockedCartService.removeFromCart.mockResolvedValue(undefined);

      await cartController.removeFromCart(req as AuthRequest, res as Response);

      expect(mockedCartService.removeFromCart).toHaveBeenCalledWith(1, 1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: 'Item removed from cart' });
    });

    it('should return 400 for invalid cart item ID', async () => {
      req.params = { id: 'invalid' };

      await cartController.removeFromCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid cart item ID' });
      expect(mockedCartService.removeFromCart).not.toHaveBeenCalled();
    });

    it('should handle errors', async () => {
      req.params = { id: '1' };

      mockedCartService.removeFromCart.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await cartController.removeFromCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('clearCart', () => {
    it('should clear cart successfully', async () => {
      mockedCartService.clearCart.mockResolvedValue(undefined);

      await cartController.clearCart(req as AuthRequest, res as Response);

      expect(mockedCartService.clearCart).toHaveBeenCalledWith(1);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: 'Cart cleared' });
    });

    it('should handle errors', async () => {
      mockedCartService.clearCart.mockRejectedValue(new Error('Database error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await cartController.clearCart(req as AuthRequest, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });

      consoleErrorSpy.mockRestore();
    });
  });
});
