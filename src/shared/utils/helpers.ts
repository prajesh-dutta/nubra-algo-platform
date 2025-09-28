// Utility helper functions

import { BacktestResult, Trade } from '../types';

/**
 * Calculate performance metrics from trade data
 */
export const calculatePerformanceMetrics = (trades: Trade[], initialCapital: number) => {
  const closedTrades = trades.filter(trade => trade.status === 'closed' && trade.pnl !== undefined);
  
  if (closedTrades.length === 0) {
    return {
      totalReturn: 0,
      winRate: 0,
      profitFactor: 0,
      maxDrawdown: 0,
      sharpeRatio: 0
    };
  }

  const totalPnL = closedTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0);
  const totalReturn = (totalPnL / initialCapital) * 100;
  
  const winningTrades = closedTrades.filter(trade => (trade.pnl || 0) > 0);
  const losingTrades = closedTrades.filter(trade => (trade.pnl || 0) < 0);
  
  const winRate = (winningTrades.length / closedTrades.length) * 100;
  
  const grossProfit = winningTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0);
  const grossLoss = Math.abs(losingTrades.reduce((sum, trade) => sum + (trade.pnl || 0), 0));
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0;

  // Calculate drawdown
  let peak = initialCapital;
  let maxDrawdown = 0;
  let runningCapital = initialCapital;

  closedTrades.forEach(trade => {
    runningCapital += (trade.pnl || 0);
    if (runningCapital > peak) {
      peak = runningCapital;
    }
    const drawdown = ((peak - runningCapital) / peak) * 100;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  });

  // Calculate Sharpe ratio (simplified)
  const returns = closedTrades.map(trade => ((trade.pnl || 0) / initialCapital) * 100);
  const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
  const returnStdDev = Math.sqrt(
    returns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / returns.length
  );
  const sharpeRatio = returnStdDev > 0 ? avgReturn / returnStdDev : 0;

  return {
    totalReturn,
    winRate,
    profitFactor,
    maxDrawdown,
    sharpeRatio
  };
};

/**
 * Format currency values
 */
export const formatCurrency = (value: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

/**
 * Format percentage values
 */
export const formatPercentage = (value: number, decimals: number = 2): string => {
  return `${value.toFixed(decimals)}%`;
};

/**
 * Format large numbers with K, M, B suffixes
 */
export const formatNumber = (value: number): string => {
  if (Math.abs(value) >= 1e9) {
    return (value / 1e9).toFixed(1) + 'B';
  }
  if (Math.abs(value) >= 1e6) {
    return (value / 1e6).toFixed(1) + 'M';
  }
  if (Math.abs(value) >= 1e3) {
    return (value / 1e3).toFixed(1) + 'K';
  }
  return value.toFixed(2);
};

/**
 * Generate unique ID
 */
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
};

/**
 * Debounce function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

/**
 * Throttle function
 */
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let lastCall = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
};

/**
 * Deep clone object
 */
export const deepClone = <T>(obj: T): T => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
  if (obj instanceof Array) return obj.map(item => deepClone(item)) as unknown as T;
  if (typeof obj === 'object') {
    const clonedObj = {} as T;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
  return obj;
};

/**
 * Calculate risk score based on strategy parameters
 */
export const calculateRiskScore = (
  maxDrawdown: number,
  volatility: number,
  leverage: number = 1
): number => {
  // Risk score from 0-100 (higher = riskier)
  const drawdownScore = Math.min(maxDrawdown * 2, 40); // Max 40 points
  const volatilityScore = Math.min(volatility * 100, 40); // Max 40 points
  const leverageScore = Math.min((leverage - 1) * 10, 20); // Max 20 points
  
  return Math.min(drawdownScore + volatilityScore + leverageScore, 100);
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const validatePasswordStrength = (password: string): {
  isValid: boolean;
  score: number;
  feedback: string[];
} => {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) score += 20;
  else feedback.push('Password must be at least 8 characters long');

  if (/[a-z]/.test(password)) score += 20;
  else feedback.push('Password must contain lowercase letters');

  if (/[A-Z]/.test(password)) score += 20;
  else feedback.push('Password must contain uppercase letters');

  if (/\d/.test(password)) score += 20;
  else feedback.push('Password must contain numbers');

  if (/[@$!%*?&]/.test(password)) score += 20;
  else feedback.push('Password must contain special characters');

  return {
    isValid: score === 100,
    score,
    feedback
  };
};

/**
 * Convert timestamp to relative time
 */
export const getRelativeTime = (timestamp: Date): string => {
  const now = new Date();
  const diff = now.getTime() - timestamp.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

/**
 * Safe JSON parse with fallback
 */
export const safeJsonParse = <T>(json: string, fallback: T): T => {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
};

/**
 * Create error response object
 */
export const createErrorResponse = (message: string, code?: string) => ({
  success: false,
  error: message,
  code,
  timestamp: new Date().toISOString()
});

/**
 * Create success response object
 */
export const createSuccessResponse = <T>(data: T, message?: string) => ({
  success: true,
  data,
  message,
  timestamp: new Date().toISOString()
});