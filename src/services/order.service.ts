import { query, getClient } from '../config/database';
import { Order, OrderItem } from '../types';

export interface OrderWithItems extends Order {
  items: Array<OrderItem & { product_name: string; product_image_url: string }>;
}

export class OrderService {
  async checkout(userId: number, cartItemIds?: number[]): Promise<OrderWithItems> {
    const client = await getClient();

    try {
      await client.query('BEGIN');

      let cartQuery = `
        SELECT c.id, c.product_id, c.quantity, p.name, p.price, p.stock, p.image_url
        FROM cart_items c
        JOIN products p ON c.product_id = p.id
        WHERE c.user_id = $1
      `;
      const queryParams: any[] = [userId];

      if (cartItemIds && cartItemIds.length > 0) {
        cartQuery += ` AND c.id = ANY($2)`;
        queryParams.push(cartItemIds);
      }

      const cartItems = await client.query(cartQuery, queryParams);

      if (cartItems.rows.length === 0) {
        throw new Error('No items to checkout');
      }

      let totalAmount = 0;
      for (const item of cartItems.rows) {
        if (item.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${item.name}`);
        }
        totalAmount += parseFloat(item.price) * item.quantity;
      }

      const orderResult = await client.query(
        `INSERT INTO orders (user_id, total_amount, status) 
         VALUES ($1, $2, 'completed') 
         RETURNING *`,
        [userId, totalAmount]
      );

      const order = orderResult.rows[0];

      const orderItems: Array<OrderItem & { product_name: string; product_image_url: string }> = [];

      for (const item of cartItems.rows) {
        const orderItemResult = await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, price) 
           VALUES ($1, $2, $3, $4) 
           RETURNING *`,
          [order.id, item.product_id, item.quantity, item.price]
        );

        orderItems.push({
          ...orderItemResult.rows[0],
          product_name: item.name,
          product_image_url: item.image_url,
        });

        await client.query(
          'UPDATE products SET stock = stock - $1 WHERE id = $2',
          [item.quantity, item.product_id]
        );
        await client.query(
          'DELETE FROM cart_items WHERE id = $1',
          [item.id]
        );
      }

      await client.query('COMMIT');

      return {
        ...order,
        items: orderItems,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getOrderHistory(userId: number): Promise<OrderWithItems[]> {
    const ordersResult = await query(
      `SELECT * FROM orders 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [userId]
    );

    const orders: OrderWithItems[] = [];

    for (const order of ordersResult.rows) {
      const itemsResult = await query(
        `SELECT oi.*, p.name as product_name, p.image_url as product_image_url
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = $1`,
        [order.id]
      );

      orders.push({
        ...order,
        items: itemsResult.rows,
      });
    }

    return orders;
  }

  async getOrderById(userId: number, orderId: number): Promise<OrderWithItems | null> {
    const orderResult = await query(
      'SELECT * FROM orders WHERE id = $1 AND user_id = $2',
      [orderId, userId]
    );

    if (orderResult.rows.length === 0) {
      return null;
    }

    const order = orderResult.rows[0];

    const itemsResult = await query(
      `SELECT oi.*, p.name as product_name, p.image_url as product_image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = $1`,
      [orderId]
    );

    return {
      ...order,
      items: itemsResult.rows,
    };
  }
}

export default new OrderService();
