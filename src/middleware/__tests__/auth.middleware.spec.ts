import { Response, NextFunction } from 'express';
import { authMiddleware, AuthRequest } from '../auth.middleware';
import jwt from 'jsonwebtoken';

jest.mock('jsonwebtoken');

const mockedJwt = jwt as jest.Mocked<typeof jwt>;

describe('AuthMiddleware', () => {
  let req: Partial<AuthRequest>;
  let res: Partial<Response>;
  let next: NextFunction;

  beforeEach(() => {
    req = {
      headers: {},
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    next = jest.fn();
    jest.clearAllMocks();
  });

  it('should authenticate valid token', () => {
    req.headers = {
      authorization: 'Bearer valid_token',
    };

    const payload = { userId: 1, email: 'test@example.com' };
    mockedJwt.verify = jest.fn().mockReturnValue(payload);

    authMiddleware(req as AuthRequest, res as Response, next);

    expect(req.user).toEqual(payload);
    expect(next).toHaveBeenCalled();
  });

  it('should reject request without token', () => {
    authMiddleware(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'No token provided' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should reject invalid token', () => {
    req.headers = {
      authorization: 'Bearer invalid_token',
    };

    mockedJwt.verify = jest.fn().mockImplementation(() => {
      throw new Error('Invalid token');
    });

    authMiddleware(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid token' });
    expect(next).not.toHaveBeenCalled();
  });

  it('should handle malformed authorization header', () => {
    req.headers = {
      authorization: 'InvalidFormat',
    };

    authMiddleware(req as AuthRequest, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid token' });
  });
});
