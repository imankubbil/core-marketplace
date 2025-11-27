import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import orderService from '../services/order.service';

export class OrderController {

  async checkout(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { cartItemIds } = req.body;

      const order = await orderService.checkout(userId, cartItemIds);

      res.status(201).json({
        message: 'Order created successfully',
        order,
      });
    } catch (error: any) {
      if (error.message === 'No items to checkout') {
        res.status(400).json({ error: error.message });
      } else if (error.message.includes('Insufficient stock')) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  }

  async getOrderHistory(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;

      const orders = await orderService.getOrderHistory(userId);

      res.status(200).json({ orders });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getOrderById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const orderId = parseInt(req.params.id);

      if (isNaN(orderId)) {
        res.status(400).json({ error: 'Invalid order ID' });
        return;
      }

      const order = await orderService.getOrderById(userId, orderId);

      if (!order) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }

      res.status(200).json({ order });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export default new OrderController();
