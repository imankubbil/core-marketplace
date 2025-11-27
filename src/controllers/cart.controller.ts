import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import cartService from '../services/cart.service';

export class CartController {

  async getCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;

      const cartItems = await cartService.getCartItems(userId);

      res.status(200).json({ cartItems });
    } catch (error) {
      console.error('Get cart error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async addToCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { productId, quantity } = req.body;

      if (!productId) {
        res.status(400).json({ error: 'Product ID is required' });
        return;
      }

      const qty = quantity || 1;

      if (qty <= 0) {
        res.status(400).json({ error: 'Quantity must be greater than 0' });
        return;
      }

      const cartItem = await cartService.addToCart(userId, productId, qty);

      res.status(201).json({
        message: 'Product added to cart',
        cartItem,
      });
    } catch (error: any) {
      if (error.message === 'Product not found') {
        res.status(404).json({ error: error.message });
      } else if (error.message === 'Insufficient stock') {
        res.status(400).json({ error: error.message });
      } else {
        console.error('Add to cart error:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async updateCartItem(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const cartItemId = parseInt(req.params.id);
      const { quantity } = req.body;

      if (isNaN(cartItemId)) {
        res.status(400).json({ error: 'Invalid cart item ID' });
        return;
      }

      if (!quantity || quantity <= 0) {
        res.status(400).json({ error: 'Valid quantity is required' });
        return;
      }

      const cartItem = await cartService.updateCartItem(userId, cartItemId, quantity);

      res.status(200).json({
        message: 'Cart item updated',
        cartItem,
      });
    } catch (error: any) {
      if (error.message === 'Cart item not found') {
        res.status(404).json({ error: error.message });
      } else if (error.message === 'Insufficient stock') {
        res.status(400).json({ error: error.message });
      } else {
        console.error('Update cart item error:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async removeFromCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const cartItemId = parseInt(req.params.id);

      if (isNaN(cartItemId)) {
        res.status(400).json({ error: 'Invalid cart item ID' });
        return;
      }

      await cartService.removeFromCart(userId, cartItemId);

      res.status(200).json({ message: 'Item removed from cart' });
    } catch (error) {
      console.error('Remove from cart error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async clearCart(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;

      await cartService.clearCart(userId);

      res.status(200).json({ message: 'Cart cleared' });
    } catch (error) {
      console.error('Clear cart error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export default new CartController();
