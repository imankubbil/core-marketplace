import { query, getClient } from '../database';
import { Pool } from 'pg';

jest.mock('pg', () => {
  const mockQuery = jest.fn();
  const mockConnect = jest.fn();
  const mockOn = jest.fn();

  return {
    Pool: jest.fn(() => ({
      query: mockQuery,
      connect: mockConnect,
      on: mockOn,
    })),
  };
});

describe('Database Config', () => {
  let mockPool: any;

  beforeEach(() => {
    jest.clearAllMocks();
    const PoolConstructor = Pool as unknown as jest.Mock;
    mockPool = new PoolConstructor();
  });

  describe('query', () => {
    it('should execute query successfully', async () => {
      const mockResult = { rows: [{ id: 1 }], rowCount: 1 };
      mockPool.query.mockResolvedValue(mockResult);

      const result = await query('SELECT * FROM users');

      expect(mockPool.query).toHaveBeenCalledWith('SELECT * FROM users', undefined);
      expect(result).toEqual(mockResult);
    });

    it('should execute query with parameters', async () => {
      const mockResult = { rows: [{ id: 1, email: 'test@example.com' }], rowCount: 1 };
      mockPool.query.mockResolvedValue(mockResult);

      const result = await query('SELECT * FROM users WHERE id = $1', [1]);

      expect(mockPool.query).toHaveBeenCalledWith('SELECT * FROM users WHERE id = $1', [1]);
      expect(result).toEqual(mockResult);
    });

    it('should warn about slow queries', async () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const mockResult = { rows: [], rowCount: 0 };

      mockPool.query.mockImplementation(() => {
        return new Promise((resolve) => {
          setTimeout(() => resolve(mockResult), 1100);
        });
      });

      await query('SELECT * FROM slow_table');

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'Slow query detected:',
        expect.objectContaining({
          text: 'SELECT * FROM slow_table',
          rows: 0,
        })
      );

      consoleWarnSpy.mockRestore();
    });
  });

  describe('getClient', () => {
    it('should return a client from pool', async () => {
      const mockClient = { query: jest.fn(), release: jest.fn() };
      mockPool.connect.mockResolvedValue(mockClient);

      const client = await getClient();

      expect(mockPool.connect).toHaveBeenCalled();
      expect(client).toBe(mockClient);
    });
  });
});
