// Core data models and interfaces

export interface UserProfile {
  userId: string;
  email: string;
  tradingExperience: 'beginner' | 'intermediate' | 'advanced';
  riskTolerance: 'conservative' | 'moderate' | 'aggressive';
  tradingGoals: string[];
  preferredInstruments: string[];
  availableCapital: number;
  tradingTimeframe: 'scalping' | 'day' | 'swing' | 'position';
  onboardingProgress: {
    currentStep: number;
    completedModules: string[];
    practiceHours: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface TradingAnalysis {
  userId: string;
  analysisDate: Date;
  tradingPatterns: {
    frequentTimeframes: string[];
    commonInstruments: string[];
    averageHoldTime: number;
    riskTolerance: 'low' | 'medium' | 'high';
  };
  performanceMetrics: {
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
    winRate: number;
  };
  automationOpportunities: {
    patternType: string;
    description: string;
    potentialImprovement: number;
  }[];
}

export interface StrategyRecommendation {
  strategyId: string;
  name: string;
  description: string;
  matchScore: number; // 0-100
  riskLevel: 'low' | 'medium' | 'high';
  expectedReturn: number;
  backtestResults: {
    period: string;
    totalReturn: number;
    sharpeRatio: number;
    maxDrawdown: number;
  };
  reasonsForMatch: string[];
}

export interface IndicatorComponent {
  id: string;
  type: 'sma' | 'ema' | 'rsi' | 'macd' | 'bollinger' | 'stochastic';
  parameters: Record<string, number | string>;
  name: string;
}

export interface ConditionComponent {
  id: string;
  type: 'price_above' | 'price_below' | 'indicator_cross' | 'volume_threshold';
  parameters: Record<string, number | string>;
  name: string;
}

export interface ActionComponent {
  id: string;
  type: 'buy' | 'sell' | 'stop_loss' | 'take_profit';
  parameters: {
    quantity?: number;
    percentage?: number;
    price?: number;
  };
  name: string;
}

export interface RiskControlComponent {
  id: string;
  type: 'max_position_size' | 'daily_loss_limit' | 'correlation_limit';
  parameters: Record<string, number>;
  name: string;
}

export interface TradingStrategy {
  strategyId: string;
  name: string;
  description: string;
  createdBy: string;
  isPublic: boolean;
  components: {
    indicators: IndicatorComponent[];
    conditions: ConditionComponent[];
    actions: ActionComponent[];
    riskControls: RiskControlComponent[];
  };
  backtestResults: BacktestResult[];
  livePerformance?: LivePerformanceMetrics;
  status: 'draft' | 'backtested' | 'live' | 'paused';
  createdAt: Date;
  updatedAt: Date;
}

export interface BacktestResult {
  strategyId: string;
  period: {
    start: Date;
    end: Date;
  };
  metrics: {
    totalReturn: number;
    annualizedReturn: number;
    sharpeRatio: number;
    sortinoRatio: number;
    maxDrawdown: number;
    winRate: number;
    profitFactor: number;
    totalTrades: number;
  };
  trades: Trade[];
  equityCurve: { date: Date; value: number }[];
}

export interface LivePerformanceMetrics {
  strategyId: string;
  startDate: Date;
  currentValue: number;
  totalReturn: number;
  dailyReturns: { date: Date; return: number }[];
  currentDrawdown: number;
  activeTrades: number;
  totalTrades: number;
}

export interface Trade {
  tradeId: string;
  strategyId: string;
  instrument: string;
  side: 'buy' | 'sell';
  quantity: number;
  entryPrice: number;
  exitPrice?: number;
  entryTime: Date;
  exitTime?: Date;
  pnl?: number;
  fees: number;
  tags: string[];
  status: 'open' | 'closed' | 'cancelled';
}

export interface RiskControls {
  maxDailyLoss: number;
  maxPositionSize: number;
  maxDrawdown: number;
  volatilityThreshold: number;
  correlationLimits: {
    maxCorrelatedPositions: number;
    correlationThreshold: number;
  };
  emergencyStopConditions: {
    marketVolatilitySpike: boolean;
    connectivityLoss: boolean;
    unusualPriceMovement: boolean;
  };
}

export interface ErrorRecoveryConfig {
  retryAttempts: number;
  backoffStrategy: 'linear' | 'exponential';
  fallbackActions: string[];
  notificationThresholds: {
    warningLevel: number;
    criticalLevel: number;
  };
  automaticRecovery: boolean;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// WebSocket message types
export interface WebSocketMessage {
  type: 'market_data' | 'trade_update' | 'strategy_alert' | 'risk_alert';
  payload: any;
  timestamp: Date;
}

// Market data types
export interface MarketData {
  symbol: string;
  price: number;
  volume: number;
  timestamp: Date;
  bid?: number;
  ask?: number;
  change?: number;
  changePercent?: number;
}

// Authentication types
export interface AuthUser {
  userId: string;
  email: string;
  role: 'user' | 'admin';
  isVerified: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
  refreshToken: string;
}