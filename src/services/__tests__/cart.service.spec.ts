import { CartService } from '../cart.service';
import { query } from '../../config/database';

jest.mock('../../config/database');

const mockedQuery = query as jest.MockedFunction<typeof query>;

describe('CartService', () => {
  let cartService: CartService;

  beforeEach(() => {
    cartService = new CartService();
    jest.clearAllMocks();
  });

  describe('getCartItems', () => {
    it('should return cart items with product details', async () => {
      const mockCartItems = [
        {
          id: 1,
          user_id: 1,
          product_id: 1,
          quantity: 2,
          created_at: new Date(),
          updated_at: new Date(),
          p_id: 1,
          name: 'Product 1',
          description: 'Description',
          price: '100.00',
          category: 'Electronics',
          stock: 10,
          image_url: 'image.jpg',
          p_created_at: new Date(),
          p_updated_at: new Date(),
        },
      ];

      mockedQuery.mockResolvedValueOnce({ rows: mockCartItems } as any);

      const result = await cartService.getCartItems(1);

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('product');
      expect(result[0].product.name).toBe('Product 1');
    });
  });

  describe('addToCart', () => {
    it('should add new product to cart', async () => {
      const mockProduct = { stock: 10 };
      const mockCartItem = {
        id: 1,
        user_id: 1,
        product_id: 1,
        quantity: 1,
      };

      mockedQuery
        .mockResolvedValueOnce({ rows: [mockProduct] } as any)
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({ rows: [mockCartItem] } as any);

      const result = await cartService.addToCart(1, 1, 1);

      expect(result).toEqual(mockCartItem);
    });

    it('should update quantity if product already in cart', async () => {
      const mockProduct = { stock: 10 };
      const existingCartItem = { id: 1, quantity: 2 };
      const updatedCartItem = { id: 1, quantity: 3 };

      mockedQuery
        .mockResolvedValueOnce({ rows: [mockProduct] } as any)
        .mockResolvedValueOnce({ rows: [existingCartItem] } as any)
        .mockResolvedValueOnce({ rows: [updatedCartItem] } as any);

      const result = await cartService.addToCart(1, 1, 1);

      expect(result.quantity).toBe(3);
    });

    it('should throw error if product not found', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] } as any);

      await expect(cartService.addToCart(1, 999, 1)).rejects.toThrow('Product not found');
    });

    it('should throw error if insufficient stock', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [{ stock: 0 }] } as any);

      await expect(cartService.addToCart(1, 1, 1)).rejects.toThrow('Insufficient stock');
    });
  });

  describe('updateCartItem', () => {
    it('should update cart item quantity', async () => {
      const mockCartItem = { product_id: 1, stock: 10 };
      const updatedItem = { id: 1, quantity: 5 };

      mockedQuery
        .mockResolvedValueOnce({ rows: [mockCartItem] } as any)
        .mockResolvedValueOnce({ rows: [updatedItem] } as any);

      const result = await cartService.updateCartItem(1, 1, 5);

      expect(result.quantity).toBe(5);
    });

    it('should throw error for invalid quantity', async () => {
      await expect(cartService.updateCartItem(1, 1, 0)).rejects.toThrow(
        'Quantity must be greater than 0'
      );
    });

    it('should throw error if cart item not found', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] } as any);

      await expect(cartService.updateCartItem(1, 999, 1)).rejects.toThrow('Cart item not found');
    });
  });

  describe('removeFromCart', () => {
    it('should remove item from cart', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] } as any);

      await cartService.removeFromCart(1, 1);

      expect(mockedQuery).toHaveBeenCalledWith(
        'DELETE FROM cart_items WHERE id = $1 AND user_id = $2',
        [1, 1]
      );
    });
  });

  describe('clearCart', () => {
    it('should clear all cart items for user', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] } as any);

      await cartService.clearCart(1);

      expect(mockedQuery).toHaveBeenCalledWith(
        'DELETE FROM cart_items WHERE user_id = $1',
        [1]
      );
    });
  });
});
