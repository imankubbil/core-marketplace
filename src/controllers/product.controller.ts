import { Request, Response } from 'express';
import productService from '../services/product.service';

export class ProductController {

  async getProducts(req: Request, res: Response): Promise<void> {
    try {
      const {
        category,
        minPrice,
        maxPrice,
        search,
        sortBy,
        limit,
        offset,
      } = req.query;

      const filter = {
        category: category as string,
        minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
        search: search as string,
        sortBy: sortBy as 'newest' | 'oldest' | 'price_asc' | 'price_desc',
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      };

      const result = await productService.getProducts(filter);

      res.status(200).json(result);
    } catch (error) {
      console.error('Get products error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getProductById(req: Request, res: Response): Promise<void> {
    try {
      const id = parseInt(req.params.id);

      if (isNaN(id)) {
        res.status(400).json({ error: 'Invalid product ID' });
        return;
      }

      const product = await productService.getProductById(id);

      if (!product) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }

      res.status(200).json(product);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async searchProducts(req: Request, res: Response): Promise<void> {
    try {
      const { q } = req.query;

      if (!q) {
        res.status(400).json({ error: 'Search query is required' });
        return;
      }

      const products = await productService.searchProducts(q as string);

      res.status(200).json({ products });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async getCategories(req: Request, res: Response): Promise<void> {
    try {
      const categories = await productService.getCategories();

      res.status(200).json({ categories });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}

export default new ProductController();
