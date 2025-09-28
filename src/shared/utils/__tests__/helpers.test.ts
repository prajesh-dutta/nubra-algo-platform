import {
  calculatePerformanceMetrics,
  formatCurrency,
  formatPercentage,
  formatNumber,
  generateId,
  deepClone,
  calculateRiskScore,
  isValidEmail,
  validatePasswordStrength,
  getRelativeTime,
  safeJsonParse,
  createErrorResponse,
  createSuccessResponse
} from '../helpers';
import { Trade } from '../../types';

describe('Helper Utils', () => {
  describe('calculatePerformanceMetrics', () => {
    const mockTrades: Trade[] = [
      {
        tradeId: '1',
        strategyId: 'strategy-1',
        instrument: 'AAPL',
        side: 'buy',
        quantity: 100,
        entryPrice: 100,
        exitPrice: 110,
        entryTime: new Date('2024-01-01'),
        exitTime: new Date('2024-01-02'),
        pnl: 1000,
        fees: 10,
        tags: [],
        status: 'closed'
      },
      {
        tradeId: '2',
        strategyId: 'strategy-1',
        instrument: 'GOOGL',
        side: 'buy',
        quantity: 50,
        entryPrice: 200,
        exitPrice: 190,
        entryTime: new Date('2024-01-03'),
        exitTime: new Date('2024-01-04'),
        pnl: -500,
        fees: 10,
        tags: [],
        status: 'closed'
      }
    ];

    it('should calculate correct performance metrics', () => {
      const metrics = calculatePerformanceMetrics(mockTrades, 10000);
      
      expect(metrics.totalReturn).toBe(5); // (1000 - 500) / 10000 * 100
      expect(metrics.winRate).toBe(50); // 1 winning trade out of 2
      expect(metrics.profitFactor).toBe(2); // 1000 / 500
      expect(metrics.maxDrawdown).toBeGreaterThanOrEqual(0);
      expect(metrics.sharpeRatio).toBeDefined();
    });

    it('should handle empty trades array', () => {
      const metrics = calculatePerformanceMetrics([], 10000);
      
      expect(metrics.totalReturn).toBe(0);
      expect(metrics.winRate).toBe(0);
      expect(metrics.profitFactor).toBe(0);
      expect(metrics.maxDrawdown).toBe(0);
      expect(metrics.sharpeRatio).toBe(0);
    });

    it('should handle only winning trades', () => {
      const winningTrades = mockTrades.filter(trade => (trade.pnl || 0) > 0);
      const metrics = calculatePerformanceMetrics(winningTrades, 10000);
      
      expect(metrics.winRate).toBe(100);
      expect(metrics.profitFactor).toBe(Infinity);
    });
  });

  describe('formatCurrency', () => {
    it('should format positive currency correctly', () => {
      expect(formatCurrency(1234.56)).toBe('$1,234.56');
    });

    it('should format negative currency correctly', () => {
      expect(formatCurrency(-1234.56)).toBe('-$1,234.56');
    });

    it('should format zero correctly', () => {
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('should handle different currencies', () => {
      expect(formatCurrency(1234.56, 'EUR')).toContain('1,234.56');
    });
  });

  describe('formatPercentage', () => {
    it('should format percentage with default decimals', () => {
      expect(formatPercentage(12.3456)).toBe('12.35%');
    });

    it('should format percentage with custom decimals', () => {
      expect(formatPercentage(12.3456, 1)).toBe('12.3%');
    });

    it('should handle negative percentages', () => {
      expect(formatPercentage(-5.67)).toBe('-5.67%');
    });
  });

  describe('formatNumber', () => {
    it('should format large numbers with B suffix', () => {
      expect(formatNumber(1500000000)).toBe('1.5B');
    });

    it('should format medium numbers with M suffix', () => {
      expect(formatNumber(2500000)).toBe('2.5M');
    });

    it('should format small large numbers with K suffix', () => {
      expect(formatNumber(1500)).toBe('1.5K');
    });

    it('should format small numbers without suffix', () => {
      expect(formatNumber(123.45)).toBe('123.45');
    });
  });

  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateId();
      const id2 = generateId();
      
      expect(id1).not.toBe(id2);
      expect(typeof id1).toBe('string');
      expect(id1.length).toBeGreaterThan(0);
    });
  });

  describe('deepClone', () => {
    it('should clone primitive values', () => {
      expect(deepClone(42)).toBe(42);
      expect(deepClone('hello')).toBe('hello');
      expect(deepClone(true)).toBe(true);
      expect(deepClone(null)).toBe(null);
    });

    it('should clone dates', () => {
      const date = new Date();
      const cloned = deepClone(date);
      
      expect(cloned).toEqual(date);
      expect(cloned).not.toBe(date);
    });

    it('should clone arrays', () => {
      const arr = [1, 2, { a: 3 }];
      const cloned = deepClone(arr);
      
      expect(cloned).toEqual(arr);
      expect(cloned).not.toBe(arr);
      expect(cloned[2]).not.toBe(arr[2]);
    });

    it('should clone objects', () => {
      const obj = { a: 1, b: { c: 2 } };
      const cloned = deepClone(obj);
      
      expect(cloned).toEqual(obj);
      expect(cloned).not.toBe(obj);
      expect(cloned.b).not.toBe(obj.b);
    });
  });

  describe('calculateRiskScore', () => {
    it('should calculate risk score correctly', () => {
      const score = calculateRiskScore(0.1, 0.2, 2);
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it('should cap risk score at 100', () => {
      const score = calculateRiskScore(1, 1, 10);
      expect(score).toBe(100);
    });

    it('should handle default leverage', () => {
      const score = calculateRiskScore(0.1, 0.2);
      expect(score).toBeGreaterThan(0);
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name+tag@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid-email')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('validatePasswordStrength', () => {
    it('should validate strong password', () => {
      const result = validatePasswordStrength('StrongPass123!');
      expect(result.isValid).toBe(true);
      expect(result.score).toBe(100);
      expect(result.feedback).toHaveLength(0);
    });

    it('should reject weak password', () => {
      const result = validatePasswordStrength('weak');
      expect(result.isValid).toBe(false);
      expect(result.score).toBeLessThan(100);
      expect(result.feedback.length).toBeGreaterThan(0);
    });

    it('should provide specific feedback', () => {
      const result = validatePasswordStrength('password');
      expect(result.feedback).toContain('Password must contain uppercase letters');
      expect(result.feedback).toContain('Password must contain numbers');
      expect(result.feedback).toContain('Password must contain special characters');
    });
  });

  describe('getRelativeTime', () => {
    it('should return "Just now" for recent timestamps', () => {
      const now = new Date();
      expect(getRelativeTime(now)).toBe('Just now');
    });

    it('should return minutes ago', () => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
      expect(getRelativeTime(fiveMinutesAgo)).toBe('5 minutes ago');
    });

    it('should return hours ago', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      expect(getRelativeTime(twoHoursAgo)).toBe('2 hours ago');
    });

    it('should return days ago', () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
      expect(getRelativeTime(threeDaysAgo)).toBe('3 days ago');
    });
  });

  describe('safeJsonParse', () => {
    it('should parse valid JSON', () => {
      const result = safeJsonParse('{"key": "value"}', {});
      expect(result).toEqual({ key: 'value' });
    });

    it('should return fallback for invalid JSON', () => {
      const fallback = { default: true };
      const result = safeJsonParse('invalid json', fallback);
      expect(result).toBe(fallback);
    });
  });

  describe('createErrorResponse', () => {
    it('should create error response with message', () => {
      const response = createErrorResponse('Test error');
      expect(response.success).toBe(false);
      expect(response.error).toBe('Test error');
      expect(response.timestamp).toBeDefined();
    });

    it('should create error response with code', () => {
      const response = createErrorResponse('Test error', 'TEST_CODE');
      expect(response.success).toBe(false);
      expect(response.error).toBe('Test error');
      expect(response.code).toBe('TEST_CODE');
    });
  });

  describe('createSuccessResponse', () => {
    it('should create success response with data', () => {
      const data = { test: true };
      const response = createSuccessResponse(data);
      expect(response.success).toBe(true);
      expect(response.data).toBe(data);
      expect(response.timestamp).toBeDefined();
    });

    it('should create success response with message', () => {
      const response = createSuccessResponse(null, 'Success message');
      expect(response.success).toBe(true);
      expect(response.message).toBe('Success message');
    });
  });
});