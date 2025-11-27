import request from 'supertest';
import express, { Application } from 'express';
import authRoutes from '../auth.routes';
import authController from '../../controllers/auth.controller';

jest.mock('../../controllers/auth.controller');

const mockedAuthController = authController as jest.Mocked<typeof authController>;

describe('Auth Routes', () => {
  let app: Application;

  beforeEach(() => {
    app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
    jest.clearAllMocks();

    mockedAuthController.register = jest.fn((req, res) => {
      res.status(201).json({ message: 'User registered successfully' });
    }) as any;

    mockedAuthController.login = jest.fn((req, res) => {
      res.status(200).json({ message: 'Login successful' });
    }) as any;
  });

  describe('POST /api/auth/register', () => {
    it('should call authController.register', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
          fullName: 'Test User',
        });

      expect(mockedAuthController.register).toHaveBeenCalled();
      expect(response.status).toBe(201);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should call authController.login', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      expect(mockedAuthController.login).toHaveBeenCalled();
      expect(response.status).toBe(200);
    });
  });
});
