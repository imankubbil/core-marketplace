import { Request, Response } from 'express';
import { AuthController } from '../auth.controller';
import authService from '../../services/auth.service';

jest.mock('../../services/auth.service');

const mockedAuthService = authService as jest.Mocked<typeof authService>;

describe('AuthController', () => {
  let authController: AuthController;
  let req: Partial<Request>;
  let res: Partial<Response>;

  beforeEach(() => {
    authController = new AuthController();
    req = {
      body: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'password123',
        fullName: 'Test User',
      };

      const mockResult = {
        user: {
          id: 1,
          email: 'test@example.com',
          full_name: 'Test User',
          created_at: new Date(),
          updated_at: new Date(),
        },
        token: 'mock-jwt-token',
      };

      mockedAuthService.register.mockResolvedValue(mockResult);

      await authController.register(req as Request, res as Response);

      expect(mockedAuthService.register).toHaveBeenCalledWith(
        'test@example.com',
        'password123',
        'Test User'
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: 'User registered successfully',
        ...mockResult,
      });
    });

    it('should return 400 if email is missing', async () => {
      req.body = {
        password: 'password123',
        fullName: 'Test User',
      };

      await authController.register(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Email, password, and full name are required',
      });
      expect(mockedAuthService.register).not.toHaveBeenCalled();
    });

    it('should return 400 if password is missing', async () => {
      req.body = {
        email: 'test@example.com',
        fullName: 'Test User',
      };

      await authController.register(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Email, password, and full name are required',
      });
    });

    it('should return 400 if fullName is missing', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      await authController.register(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Email, password, and full name are required',
      });
    });

    it('should return 400 if email format is invalid', async () => {
      req.body = {
        email: 'invalid-email',
        password: 'password123',
        fullName: 'Test User',
      };

      await authController.register(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Invalid email format',
      });
    });

    it('should return 400 if password is too short', async () => {
      req.body = {
        email: 'test@example.com',
        password: '123',
        fullName: 'Test User',
      };

      await authController.register(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Password must be at least 6 characters',
      });
    });

    it('should return 409 if user already exists', async () => {
      req.body = {
        email: 'existing@example.com',
        password: 'password123',
        fullName: 'Test User',
      };

      mockedAuthService.register.mockRejectedValue(
        new Error('User already exists')
      );

      await authController.register(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ error: 'User already exists' });
    });

    it('should return 500 on internal server error', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'password123',
        fullName: 'Test User',
      };

      mockedAuthService.register.mockRejectedValue(
        new Error('Database connection failed')
      );

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await authController.register(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockResult = {
        user: {
          id: 1,
          email: 'test@example.com',
          full_name: 'Test User',
          created_at: new Date(),
          updated_at: new Date(),
        },
        token: 'mock-jwt-token',
      };

      mockedAuthService.login.mockResolvedValue(mockResult);

      await authController.login(req as Request, res as Response);

      expect(mockedAuthService.login).toHaveBeenCalledWith(
        'test@example.com',
        'password123'
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Login successful',
        ...mockResult,
      });
    });

    it('should return 400 if email is missing', async () => {
      req.body = {
        password: 'password123',
      };

      await authController.login(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Email and password are required',
      });
      expect(mockedAuthService.login).not.toHaveBeenCalled();
    });

    it('should return 400 if password is missing', async () => {
      req.body = {
        email: 'test@example.com',
      };

      await authController.login(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Email and password are required',
      });
    });

    it('should return 401 for invalid credentials', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      mockedAuthService.login.mockRejectedValue(
        new Error('Invalid credentials')
      );

      await authController.login(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({ error: 'Invalid credentials' });
    });

    it('should return 500 on internal server error', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      mockedAuthService.login.mockRejectedValue(
        new Error('Database connection failed')
      );

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      await authController.login(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });
      expect(consoleErrorSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });
  });
});
