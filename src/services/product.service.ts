import { query } from '../config/database';
import { Product } from '../types';

export interface ProductFilter {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'newest' | 'oldest' | 'price_asc' | 'price_desc';
  limit?: number;
  offset?: number;
}

export class ProductService {
  async getProducts(filter: ProductFilter = {}): Promise<{ products: Product[]; total: number }> {
    const startTime = Date.now();

    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (filter.category) {
      conditions.push(`category = $${paramIndex}`);
      params.push(filter.category);
      paramIndex++;
    }

    if (filter.minPrice !== undefined) {
      conditions.push(`price >= $${paramIndex}`);
      params.push(filter.minPrice);
      paramIndex++;
    }

    if (filter.maxPrice !== undefined) {
      conditions.push(`price <= $${paramIndex}`);
      params.push(filter.maxPrice);
      paramIndex++;
    }

    if (filter.search) {
      conditions.push(`(name ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`);
      params.push(`%${filter.search}%`);
      paramIndex++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let orderBy = 'ORDER BY created_at DESC';
    if (filter.sortBy === 'oldest') {
      orderBy = 'ORDER BY created_at ASC';
    } else if (filter.sortBy === 'price_asc') {
      orderBy = 'ORDER BY price ASC';
    } else if (filter.sortBy === 'price_desc') {
      orderBy = 'ORDER BY price DESC';
    }

    const countResult = await query(
      `SELECT COUNT(*) as total FROM products ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].total);

    const limit = filter.limit || 20;
    const offset = filter.offset || 0;

    const result = await query(
      `SELECT * FROM products ${whereClause} ${orderBy} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    const duration = Date.now() - startTime;
    if (duration > 1000) {
      console.warn(`Product search took ${duration}ms - exceeds 1s requirement`);
    }

    return {
      products: result.rows,
      total,
    };
  }

  async getProductById(id: number): Promise<Product | null> {
    const result = await query(
      'SELECT * FROM products WHERE id = $1',
      [id]
    );

    return result.rows.length > 0 ? result.rows[0] : null;
  }

  async getCategories(): Promise<string[]> {
    const result = await query(
      'SELECT DISTINCT category FROM products ORDER BY category'
    );

    return result.rows.map(row => row.category);
  }

  async searchProducts(searchTerm: string): Promise<Product[]> {
    const startTime = Date.now();

    const result = await query(
      `SELECT * FROM products 
       WHERE name ILIKE $1 OR description ILIKE $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [`%${searchTerm}%`]
    );

    const duration = Date.now() - startTime;
    if (duration > 1000) {
      console.warn(`Product search took ${duration}ms - exceeds 1s requirement`);
    }

    return result.rows;
  }
}

export default new ProductService();
