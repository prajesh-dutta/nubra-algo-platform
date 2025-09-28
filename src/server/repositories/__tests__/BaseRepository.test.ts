import { BaseRepository } from '../BaseRepository';
import { db } from '../../database/connection';

// Mock the database connection
jest.mock('../../database/connection', () => ({
  db: {
    query: jest.fn(),
    transaction: jest.fn(),
  },
}));

// Test implementation of BaseRepository
class TestRepository extends BaseRepository<{ id: string; name: string; email: string }> {
  constructor() {
    super('test_table', 'id');
  }
}

describe('BaseRepository', () => {
  let repository: TestRepository;
  const mockDb = db as jest.Mocked<typeof db>;

  beforeEach(() => {
    repository = new TestRepository();
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should find a record by ID', async () => {
      const mockRecord = { id: '1', name: 'Test', email: 'test@example.com' };
      mockDb.query.mockResolvedValueOnce({ rows: [mockRecord] } as any);

      const result = await repository.findById('1');

      expect(mockDb.query).toHaveBeenCalledWith(
        'SELECT * FROM test_table WHERE id = $1',
        ['1']
      );
      expect(result).toEqual(mockRecord);
    });

    it('should return null if record not found', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [] } as any);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle database errors', async () => {
      const error = new Error('Database error');
      mockDb.query.mockRejectedValueOnce(error);

      await expect(repository.findById('1')).rejects.toThrow('Database error');
    });
  });

  describe('findBy', () => {
    it('should find records by conditions', async () => {
      const mockRecords = [
        { id: '1', name: 'Test1', email: 'test1@example.com' },
        { id: '2', name: 'Test2', email: 'test2@example.com' }
      ];
      mockDb.query.mockResolvedValueOnce({ rows: mockRecords } as any);

      const result = await repository.findBy({ name: 'Test' });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM test_table'),
        ['Test']
      );
      expect(result).toEqual(mockRecords);
    });

    it('should handle empty conditions', async () => {
      const mockRecords = [{ id: '1', name: 'Test', email: 'test@example.com' }];
      mockDb.query.mockResolvedValueOnce({ rows: mockRecords } as any);

      const result = await repository.findBy({});

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM test_table'),
        []
      );
      expect(result).toEqual(mockRecords);
    });

    it('should apply ordering and pagination options', async () => {
      const mockRecords = [{ id: '1', name: 'Test', email: 'test@example.com' }];
      mockDb.query.mockResolvedValueOnce({ rows: mockRecords } as any);

      await repository.findBy(
        { name: 'Test' },
        { orderBy: 'created_at', direction: 'ASC', limit: 10, offset: 5 }
      );

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('ORDER BY created_at ASC'),
        ['Test']
      );
    });
  });

  describe('create', () => {
    it('should create a new record', async () => {
      const newRecord = { name: 'New Test', email: 'new@example.com' };
      const createdRecord = { id: '1', ...newRecord };
      mockDb.query.mockResolvedValueOnce({ rows: [createdRecord] } as any);

      const result = await repository.create(newRecord);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO test_table'),
        ['New Test', 'new@example.com']
      );
      expect(result).toEqual(createdRecord);
    });

    it('should filter out undefined values', async () => {
      const newRecord = { name: 'Test', email: undefined };
      const createdRecord = { id: '1', name: 'Test', email: 'test@example.com' };
      mockDb.query.mockResolvedValueOnce({ rows: [createdRecord] } as any);

      await repository.create(newRecord as any);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO test_table (name)'),
        ['Test']
      );
    });
  });

  describe('update', () => {
    it('should update a record', async () => {
      const updates = { name: 'Updated Test' };
      const updatedRecord = { id: '1', name: 'Updated Test', email: 'test@example.com' };
      mockDb.query.mockResolvedValueOnce({ rows: [updatedRecord] } as any);

      const result = await repository.update('1', updates);

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE test_table SET name = $1 WHERE id = $2'),
        ['Updated Test', '1']
      );
      expect(result).toEqual(updatedRecord);
    });

    it('should return null if record not found', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [] } as any);

      const result = await repository.update('nonexistent', { name: 'Test' });

      expect(result).toBeNull();
    });

    it('should throw error for empty updates', async () => {
      await expect(repository.update('1', {})).rejects.toThrow('No valid updates provided');
    });
  });

  describe('delete', () => {
    it('should delete a record', async () => {
      mockDb.query.mockResolvedValueOnce({ rowCount: 1 } as any);

      const result = await repository.delete('1');

      expect(mockDb.query).toHaveBeenCalledWith(
        'DELETE FROM test_table WHERE id = $1',
        ['1']
      );
      expect(result).toBe(true);
    });

    it('should return false if record not found', async () => {
      mockDb.query.mockResolvedValueOnce({ rowCount: 0 } as any);

      const result = await repository.delete('nonexistent');

      expect(result).toBe(false);
    });
  });

  describe('exists', () => {
    it('should return true if record exists', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [{ exists: true }] } as any);

      const result = await repository.exists('1');

      expect(result).toBe(true);
    });

    it('should return false if record does not exist', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [] } as any);

      const result = await repository.exists('nonexistent');

      expect(result).toBe(false);
    });
  });

  describe('count', () => {
    it('should count records with conditions', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [{ total: '5' }] } as any);

      const result = await repository.count({ name: 'Test' });

      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT COUNT(*) as total FROM test_table WHERE name = $1'),
        ['Test']
      );
      expect(result).toBe(5);
    });

    it('should count all records when no conditions provided', async () => {
      mockDb.query.mockResolvedValueOnce({ rows: [{ total: '10' }] } as any);

      const result = await repository.count();

      expect(mockDb.query).toHaveBeenCalledWith(
        'SELECT COUNT(*) as total FROM test_table ',
        []
      );
      expect(result).toBe(10);
    });
  });

  describe('findAll', () => {
    it('should return paginated results', async () => {
      const mockRecords = [
        { id: '1', name: 'Test1', email: 'test1@example.com' },
        { id: '2', name: 'Test2', email: 'test2@example.com' }
      ];
      
      mockDb.query
        .mockResolvedValueOnce({ rows: [{ total: '10' }] } as any) // count query
        .mockResolvedValueOnce({ rows: mockRecords } as any); // data query

      const result = await repository.findAll(1, 2, 'created_at', 'DESC');

      expect(result).toEqual({
        data: mockRecords,
        pagination: {
          page: 1,
          limit: 2,
          total: 10,
          totalPages: 5
        }
      });
    });
  });

  describe('transaction', () => {
    it('should execute callback in transaction', async () => {
      const mockCallback = jest.fn().mockResolvedValue('result');
      mockDb.transaction.mockImplementation(callback => callback({} as any));

      const result = await repository.transaction(mockCallback);

      expect(mockDb.transaction).toHaveBeenCalledWith(mockCallback);
      expect(mockCallback).toHaveBeenCalled();
    });
  });
});