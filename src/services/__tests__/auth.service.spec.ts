import { AuthService } from '../auth.service';
import { query } from '../../config/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

jest.mock('../../config/database');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

const mockedQuery = query as jest.MockedFunction<typeof query>;
const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;
const mockedJwt = jwt as jest.Mocked<typeof jwt>;

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      const fullName = 'Test User';

      mockedQuery
        .mockResolvedValueOnce({ rows: [] } as any)
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            email,
            full_name: fullName,
            created_at: new Date(),
            updated_at: new Date(),
          }],
        } as any);

      mockedBcrypt.hash = jest.fn().mockResolvedValue('hashed_password');
      mockedJwt.sign = jest.fn().mockReturnValue('test_token');

      const result = await authService.register(email, password, fullName);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.email).toBe(email);
      expect(result.token).toBe('test_token');
      expect(mockedBcrypt.hash).toHaveBeenCalledWith(password, 10);
    });

    it('should throw error if user already exists', async () => {
      mockedQuery.mockResolvedValueOnce({
        rows: [{ id: 1 }],
      } as any);

      await expect(
        authService.register('test@example.com', 'password123', 'Test User')
      ).rejects.toThrow('User already exists');
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const email = 'test@example.com';
      const password = 'password123';

      mockedQuery.mockResolvedValueOnce({
        rows: [{
          id: 1,
          email,
          password_hash: 'hashed_password',
          full_name: 'Test User',
          created_at: new Date(),
          updated_at: new Date(),
        }],
      } as any);

      mockedBcrypt.compare = jest.fn().mockResolvedValue(true);
      mockedJwt.sign = jest.fn().mockReturnValue('test_token');

      const result = await authService.login(email, password);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.email).toBe(email);
      expect(result.token).toBe('test_token');
    });

    it('should throw error for invalid email', async () => {
      mockedQuery.mockResolvedValueOnce({ rows: [] } as any);

      await expect(
        authService.login('invalid@example.com', 'password123')
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw error for invalid password', async () => {
      mockedQuery.mockResolvedValueOnce({
        rows: [{
          id: 1,
          email: 'test@example.com',
          password_hash: 'hashed_password',
          full_name: 'Test User',
        }],
      } as any);

      mockedBcrypt.compare = jest.fn().mockResolvedValue(false);

      await expect(
        authService.login('test@example.com', 'wrongpassword')
      ).rejects.toThrow('Invalid credentials');
    });
  });

  describe('verifyToken', () => {
    it('should verify token successfully', () => {
      const payload = { userId: 1, email: 'test@example.com' };
      mockedJwt.verify = jest.fn().mockReturnValue(payload);

      const result = authService.verifyToken('test_token');

      expect(result).toEqual(payload);
      expect(mockedJwt.verify).toHaveBeenCalledWith(
        'test_token',
        expect.any(String)
      );
    });
  });
});
