// Data transformation utilities for API responses and database models

import { 
  UserProfile, 
  TradingStrategy, 
  Trade, 
  BacktestResult, 
  TradingAnalysis,
  StrategyRecommendation,
  LivePerformanceMetrics
} from '../types';

/**
 * Transform raw user data from database to UserProfile interface
 */
export const transformUserProfile = (rawUser: any): UserProfile => {
  return {
    userId: rawUser.user_id || rawUser.userId,
    email: rawUser.email,
    tradingExperience: rawUser.trading_experience || rawUser.tradingExperience || 'beginner',
    riskTolerance: rawUser.risk_tolerance || rawUser.riskTolerance || 'moderate',
    tradingGoals: Array.isArray(rawUser.trading_goals) 
      ? rawUser.trading_goals 
      : (rawUser.tradingGoals || []),
    preferredInstruments: Array.isArray(rawUser.preferred_instruments)
      ? rawUser.preferred_instruments
      : (rawUser.preferredInstruments || []),
    availableCapital: Number(rawUser.available_capital || rawUser.availableCapital || 0),
    tradingTimeframe: rawUser.trading_timeframe || rawUser.tradingTimeframe || 'day',
    onboardingProgress: {
      currentStep: Number(rawUser.onboarding_current_step || rawUser.onboardingProgress?.currentStep || 0),
      completedModules: Array.isArray(rawUser.onboarding_completed_modules)
        ? rawUser.onboarding_completed_modules
        : (rawUser.onboardingProgress?.completedModules || []),
      practiceHours: Number(rawUser.onboarding_practice_hours || rawUser.onboardingProgress?.practiceHours || 0)
    },
    createdAt: new Date(rawUser.created_at || rawUser.createdAt),
    updatedAt: new Date(rawUser.updated_at || rawUser.updatedAt)
  };
};

/**
 * Transform UserProfile to database format
 */
export const transformUserProfileToDb = (profile: Partial<UserProfile>) => {
  return {
    user_id: profile.userId,
    email: profile.email,
    trading_experience: profile.tradingExperience,
    risk_tolerance: profile.riskTolerance,
    trading_goals: JSON.stringify(profile.tradingGoals || []),
    preferred_instruments: JSON.stringify(profile.preferredInstruments || []),
    available_capital: profile.availableCapital,
    trading_timeframe: profile.tradingTimeframe,
    onboarding_current_step: profile.onboardingProgress?.currentStep,
    onboarding_completed_modules: JSON.stringify(profile.onboardingProgress?.completedModules || []),
    onboarding_practice_hours: profile.onboardingProgress?.practiceHours,
    updated_at: new Date()
  };
};

/**
 * Transform raw strategy data from database to TradingStrategy interface
 */
export const transformTradingStrategy = (rawStrategy: any): TradingStrategy => {
  return {
    strategyId: rawStrategy.strategy_id || rawStrategy.strategyId,
    name: rawStrategy.name,
    description: rawStrategy.description,
    createdBy: rawStrategy.created_by || rawStrategy.createdBy,
    isPublic: Boolean(rawStrategy.is_public || rawStrategy.isPublic),
    components: {
      indicators: Array.isArray(rawStrategy.indicators) 
        ? rawStrategy.indicators 
        : JSON.parse(rawStrategy.indicators || '[]'),
      conditions: Array.isArray(rawStrategy.conditions)
        ? rawStrategy.conditions
        : JSON.parse(rawStrategy.conditions || '[]'),
      actions: Array.isArray(rawStrategy.actions)
        ? rawStrategy.actions
        : JSON.parse(rawStrategy.actions || '[]'),
      riskControls: Array.isArray(rawStrategy.risk_controls)
        ? rawStrategy.risk_controls
        : JSON.parse(rawStrategy.risk_controls || '[]')
    },
    backtestResults: Array.isArray(rawStrategy.backtest_results)
      ? rawStrategy.backtest_results
      : JSON.parse(rawStrategy.backtest_results || '[]'),
    livePerformance: rawStrategy.live_performance 
      ? (typeof rawStrategy.live_performance === 'string' 
          ? JSON.parse(rawStrategy.live_performance)
          : rawStrategy.live_performance)
      : undefined,
    status: rawStrategy.status || 'draft',
    createdAt: new Date(rawStrategy.created_at || rawStrategy.createdAt),
    updatedAt: new Date(rawStrategy.updated_at || rawStrategy.updatedAt)
  };
};

/**
 * Transform TradingStrategy to database format
 */
export const transformTradingStrategyToDb = (strategy: Partial<TradingStrategy>) => {
  return {
    strategy_id: strategy.strategyId,
    name: strategy.name,
    description: strategy.description,
    created_by: strategy.createdBy,
    is_public: strategy.isPublic,
    indicators: JSON.stringify(strategy.components?.indicators || []),
    conditions: JSON.stringify(strategy.components?.conditions || []),
    actions: JSON.stringify(strategy.components?.actions || []),
    risk_controls: JSON.stringify(strategy.components?.riskControls || []),
    backtest_results: JSON.stringify(strategy.backtestResults || []),
    live_performance: strategy.livePerformance ? JSON.stringify(strategy.livePerformance) : null,
    status: strategy.status,
    updated_at: new Date()
  };
};

/**
 * Transform raw trade data from database to Trade interface
 */
export const transformTrade = (rawTrade: any): Trade => {
  return {
    tradeId: rawTrade.trade_id || rawTrade.tradeId,
    strategyId: rawTrade.strategy_id || rawTrade.strategyId,
    instrument: rawTrade.instrument,
    side: rawTrade.side,
    quantity: Number(rawTrade.quantity),
    entryPrice: Number(rawTrade.entry_price || rawTrade.entryPrice),
    exitPrice: rawTrade.exit_price ? Number(rawTrade.exit_price) : undefined,
    entryTime: new Date(rawTrade.entry_time || rawTrade.entryTime),
    exitTime: rawTrade.exit_time ? new Date(rawTrade.exit_time) : undefined,
    pnl: rawTrade.pnl ? Number(rawTrade.pnl) : undefined,
    fees: Number(rawTrade.fees || 0),
    tags: Array.isArray(rawTrade.tags) 
      ? rawTrade.tags 
      : JSON.parse(rawTrade.tags || '[]'),
    status: rawTrade.status || 'open'
  };
};

/**
 * Transform Trade to database format
 */
export const transformTradeToDb = (trade: Partial<Trade>) => {
  return {
    trade_id: trade.tradeId,
    strategy_id: trade.strategyId,
    instrument: trade.instrument,
    side: trade.side,
    quantity: trade.quantity,
    entry_price: trade.entryPrice,
    exit_price: trade.exitPrice,
    entry_time: trade.entryTime,
    exit_time: trade.exitTime,
    pnl: trade.pnl,
    fees: trade.fees,
    tags: JSON.stringify(trade.tags || []),
    status: trade.status
  };
};

/**
 * Transform raw backtest result data
 */
export const transformBacktestResult = (rawResult: any): BacktestResult => {
  return {
    strategyId: rawResult.strategy_id || rawResult.strategyId,
    period: {
      start: new Date(rawResult.period_start || rawResult.period?.start),
      end: new Date(rawResult.period_end || rawResult.period?.end)
    },
    metrics: {
      totalReturn: Number(rawResult.total_return || rawResult.metrics?.totalReturn || 0),
      annualizedReturn: Number(rawResult.annualized_return || rawResult.metrics?.annualizedReturn || 0),
      sharpeRatio: Number(rawResult.sharpe_ratio || rawResult.metrics?.sharpeRatio || 0),
      sortinoRatio: Number(rawResult.sortino_ratio || rawResult.metrics?.sortinoRatio || 0),
      maxDrawdown: Number(rawResult.max_drawdown || rawResult.metrics?.maxDrawdown || 0),
      winRate: Number(rawResult.win_rate || rawResult.metrics?.winRate || 0),
      profitFactor: Number(rawResult.profit_factor || rawResult.metrics?.profitFactor || 0),
      totalTrades: Number(rawResult.total_trades || rawResult.metrics?.totalTrades || 0)
    },
    trades: Array.isArray(rawResult.trades) 
      ? rawResult.trades.map(transformTrade)
      : JSON.parse(rawResult.trades || '[]').map(transformTrade),
    equityCurve: Array.isArray(rawResult.equity_curve)
      ? rawResult.equity_curve.map((point: any) => ({
          date: new Date(point.date),
          value: Number(point.value)
        }))
      : JSON.parse(rawResult.equity_curve || '[]').map((point: any) => ({
          date: new Date(point.date),
          value: Number(point.value)
        }))
  };
};

/**
 * Transform trading analysis data
 */
export const transformTradingAnalysis = (rawAnalysis: any): TradingAnalysis => {
  return {
    userId: rawAnalysis.user_id || rawAnalysis.userId,
    analysisDate: new Date(rawAnalysis.analysis_date || rawAnalysis.analysisDate),
    tradingPatterns: {
      frequentTimeframes: Array.isArray(rawAnalysis.frequent_timeframes)
        ? rawAnalysis.frequent_timeframes
        : JSON.parse(rawAnalysis.frequent_timeframes || '[]'),
      commonInstruments: Array.isArray(rawAnalysis.common_instruments)
        ? rawAnalysis.common_instruments
        : JSON.parse(rawAnalysis.common_instruments || '[]'),
      averageHoldTime: Number(rawAnalysis.average_hold_time || rawAnalysis.tradingPatterns?.averageHoldTime || 0),
      riskTolerance: rawAnalysis.risk_tolerance || rawAnalysis.tradingPatterns?.riskTolerance || 'medium'
    },
    performanceMetrics: {
      totalReturn: Number(rawAnalysis.total_return || rawAnalysis.performanceMetrics?.totalReturn || 0),
      sharpeRatio: Number(rawAnalysis.sharpe_ratio || rawAnalysis.performanceMetrics?.sharpeRatio || 0),
      maxDrawdown: Number(rawAnalysis.max_drawdown || rawAnalysis.performanceMetrics?.maxDrawdown || 0),
      winRate: Number(rawAnalysis.win_rate || rawAnalysis.performanceMetrics?.winRate || 0)
    },
    automationOpportunities: Array.isArray(rawAnalysis.automation_opportunities)
      ? rawAnalysis.automation_opportunities
      : JSON.parse(rawAnalysis.automation_opportunities || '[]')
  };
};

/**
 * Transform strategy recommendation data
 */
export const transformStrategyRecommendation = (rawRecommendation: any): StrategyRecommendation => {
  return {
    strategyId: rawRecommendation.strategy_id || rawRecommendation.strategyId,
    name: rawRecommendation.name,
    description: rawRecommendation.description,
    matchScore: Number(rawRecommendation.match_score || rawRecommendation.matchScore || 0),
    riskLevel: rawRecommendation.risk_level || rawRecommendation.riskLevel || 'medium',
    expectedReturn: Number(rawRecommendation.expected_return || rawRecommendation.expectedReturn || 0),
    backtestResults: {
      period: rawRecommendation.backtest_period || rawRecommendation.backtestResults?.period || '',
      totalReturn: Number(rawRecommendation.backtest_total_return || rawRecommendation.backtestResults?.totalReturn || 0),
      sharpeRatio: Number(rawRecommendation.backtest_sharpe_ratio || rawRecommendation.backtestResults?.sharpeRatio || 0),
      maxDrawdown: Number(rawRecommendation.backtest_max_drawdown || rawRecommendation.backtestResults?.maxDrawdown || 0)
    },
    reasonsForMatch: Array.isArray(rawRecommendation.reasons_for_match)
      ? rawRecommendation.reasons_for_match
      : JSON.parse(rawRecommendation.reasons_for_match || '[]')
  };
};

/**
 * Sanitize user input to prevent XSS and injection attacks
 */
export const sanitizeInput = (input: string): string => {
  if (typeof input !== 'string') return '';
  
  return input
    .replace(/[<>]/g, '') // Remove < and > characters
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
};

/**
 * Validate and transform pagination parameters
 */
export const transformPaginationParams = (query: any) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Transform database error to user-friendly message
 */
export const transformDbError = (error: any): string => {
  if (error.code === '23505') { // Unique constraint violation
    return 'A record with this information already exists';
  }
  if (error.code === '23503') { // Foreign key constraint violation
    return 'Referenced record does not exist';
  }
  if (error.code === '23502') { // Not null constraint violation
    return 'Required field is missing';
  }
  
  return 'Database operation failed';
};

/**
 * Create a safe object for logging (removes sensitive data)
 */
export const createSafeLogObject = (obj: any): any => {
  const sensitiveFields = ['password', 'token', 'refreshToken', 'secret', 'key'];
  
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  const safeObj: any = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
      safeObj[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      safeObj[key] = createSafeLogObject(value);
    } else {
      safeObj[key] = value;
    }
  }
  
  return safeObj;
};