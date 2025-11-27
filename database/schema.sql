-- Database Schema for Marketplace System

CREATE DATABASE IF NOT EXISTS imajin_marketplace;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_created_at ON products(created_at);

-- Cart items table
CREATE TABLE IF NOT EXISTS cart_items (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);

-- Insert sample products
INSERT INTO products (name, description, price, category, stock, image_url) VALUES
('Wireless Headphones', 'High-quality Bluetooth headphones with noise cancellation', 149.99, 'Electronics', 50, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e'),
('Smart Watch', 'Fitness tracker with heart rate monitor', 299.99, 'Electronics', 30, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30'),
('Laptop Backpack', 'Waterproof backpack with laptop compartment', 59.99, 'Accessories', 100, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62'),
('Coffee Maker', 'Automatic drip coffee maker with timer', 79.99, 'Home & Kitchen', 40, 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6'),
('Running Shoes', 'Comfortable running shoes for daily training', 89.99, 'Sports', 60, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff'),
('Desk Lamp', 'LED desk lamp with adjustable brightness', 39.99, 'Home & Kitchen', 75, 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15'),
('Yoga Mat', 'Non-slip exercise yoga mat', 29.99, 'Sports', 80, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f'),
('Bluetooth Speaker', 'Portable waterproof speaker', 69.99, 'Electronics', 45, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1'),
('Water Bottle', 'Insulated stainless steel water bottle', 24.99, 'Sports', 120, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8'),
('Notebook Set', 'Premium leather notebook set', 34.99, 'Accessories', 90, 'https://images.unsplash.com/photo-1531346878377-a5be20888e57');
