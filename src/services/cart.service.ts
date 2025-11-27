import { query, getClient } from '../config/database';
import { CartItem, Product } from '../types';

export interface CartItemWithProduct extends CartItem {
  product: Product;
}

export class CartService {

  async getCartItems(userId: number): Promise<CartItemWithProduct[]> {
    const result = await query(
      `SELECT 
        c.id, c.user_id, c.product_id, c.quantity, c.created_at, c.updated_at,
        p.id as p_id, p.name, p.description, p.price, p.category, p.stock, p.image_url,
        p.created_at as p_created_at, p.updated_at as p_updated_at
       FROM cart_items c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1
       ORDER BY c.created_at DESC`,
      [userId]
    );

    return result.rows.map(row => ({
      id: row.id,
      user_id: row.user_id,
      product_id: row.product_id,
      quantity: row.quantity,
      created_at: row.created_at,
      updated_at: row.updated_at,
      product: {
        id: row.p_id,
        name: row.name,
        description: row.description,
        price: parseFloat(row.price),
        category: row.category,
        stock: row.stock,
        image_url: row.image_url,
        created_at: row.p_created_at,
        updated_at: row.p_updated_at,
      },
    }));
  }

  async addToCart(userId: number, productId: number, quantity: number = 1): Promise<CartItem> {

    const productResult = await query(
      'SELECT stock FROM products WHERE id = $1',
      [productId]
    );

    if (productResult.rows.length === 0) {
      throw new Error('Product not found');
    }

    if (productResult.rows[0].stock < quantity) {
      throw new Error('Insufficient stock');
    }

    const existingItem = await query(
      'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [userId, productId]
    );

    if (existingItem.rows.length > 0) {
      const newQuantity = existingItem.rows[0].quantity + quantity;
      const result = await query(
        `UPDATE cart_items 
         SET quantity = $1, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $2 
         RETURNING *`,
        [newQuantity, existingItem.rows[0].id]
      );
      return result.rows[0];
    } else {
      const result = await query(
        `INSERT INTO cart_items (user_id, product_id, quantity) 
         VALUES ($1, $2, $3) 
         RETURNING *`,
        [userId, productId, quantity]
      );
      return result.rows[0];
    }
  }

  async updateCartItem(userId: number, cartItemId: number, quantity: number): Promise<CartItem> {
    if (quantity <= 0) {
      throw new Error('Quantity must be greater than 0');
    }
    const cartItem = await query(
      `SELECT c.product_id, p.stock 
       FROM cart_items c
       JOIN products p ON c.product_id = p.id
       WHERE c.id = $1 AND c.user_id = $2`,
      [cartItemId, userId]
    );

    if (cartItem.rows.length === 0) {
      throw new Error('Cart item not found');
    }

    if (cartItem.rows[0].stock < quantity) {
      throw new Error('Insufficient stock');
    }

    const result = await query(
      `UPDATE cart_items 
       SET quantity = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 AND user_id = $3 
       RETURNING *`,
      [quantity, cartItemId, userId]
    );

    return result.rows[0];
  }

  async removeFromCart(userId: number, cartItemId: number): Promise<void> {
    await query(
      'DELETE FROM cart_items WHERE id = $1 AND user_id = $2',
      [cartItemId, userId]
    );
  }

  async clearCart(userId: number): Promise<void> {
    await query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
  }
}

export default new CartService();
