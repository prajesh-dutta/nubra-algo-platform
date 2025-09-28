// Application constants

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    REFRESH: '/api/auth/refresh',
    LOGOUT: '/api/auth/logout',
    PROFILE: '/api/auth/profile'
  },
  USERS: {
    PROFILE: '/api/users/profile',
    ANALYSIS: '/api/users/analysis',
    ONBOARDING: '/api/users/onboarding'
  },
  STRATEGIES: {
    LIST: '/api/strategies',
    CREATE: '/api/strategies',
    GET: '/api/strategies/:id',
    UPDATE: '/api/strategies/:id',
    DELETE: '/api/strategies/:id',
    BACKTEST: '/api/strategies/:id/backtest',
    RECOMMENDATIONS: '/api/strategies/recommendations'
  },
  TRADES: {
    LIST: '/api/trades',
    CREATE: '/api/trades',
    GET: '/api/trades/:id',
    UPDATE: '/api/trades/:id'
  },
  ANALYTICS: {
    PERFORMANCE: '/api/analytics/performance',
    COMPARISON: '/api/analytics/comparison',
    RISK: '/api/analytics/risk'
  },
  MARKET_DATA: {
    LIVE: '/api/market-data/live',
    HISTORICAL: '/api/market-data/historical',
    INSTRUMENTS: '/api/market-data/instruments'
  },
  COMMUNITY: {
    STRATEGIES: '/api/community/strategies',
    FORUMS: '/api/community/forums',
    MENTORSHIP: '/api/community/mentorship'
  }
} as const;

export const WEBSOCKET_EVENTS = {
  MARKET_DATA: 'market_data',
  TRADE_UPDATE: 'trade_update',
  STRATEGY_ALERT: 'strategy_alert',
  RISK_ALERT: 'risk_alert',
  PERFORMANCE_UPDATE: 'performance_update'
} as const;

export const TRADING_TIMEFRAMES = {
  SCALPING: 'scalping',
  DAY: 'day',
  SWING: 'swing',
  POSITION: 'position'
} as const;

export const RISK_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
} as const;

export const STRATEGY_STATUS = {
  DRAFT: 'draft',
  BACKTESTED: 'backtested',
  LIVE: 'live',
  PAUSED: 'paused'
} as const;

export const TRADE_STATUS = {
  OPEN: 'open',
  CLOSED: 'closed',
  CANCELLED: 'cancelled'
} as const;

export const INDICATOR_TYPES = {
  SMA: 'sma',
  EMA: 'ema',
  RSI: 'rsi',
  MACD: 'macd',
  BOLLINGER: 'bollinger',
  STOCHASTIC: 'stochastic'
} as const;

export const CONDITION_TYPES = {
  PRICE_ABOVE: 'price_above',
  PRICE_BELOW: 'price_below',
  INDICATOR_CROSS: 'indicator_cross',
  VOLUME_THRESHOLD: 'volume_threshold'
} as const;

export const ACTION_TYPES = {
  BUY: 'buy',
  SELL: 'sell',
  STOP_LOSS: 'stop_loss',
  TAKE_PROFIT: 'take_profit'
} as const;

export const RISK_CONTROL_TYPES = {
  MAX_POSITION_SIZE: 'max_position_size',
  DAILY_LOSS_LIMIT: 'daily_loss_limit',
  CORRELATION_LIMIT: 'correlation_limit'
} as const;

export const ONBOARDING_STEPS = {
  WELCOME: 0,
  PROFILE_SETUP: 1,
  TRADING_BASICS: 2,
  STRATEGY_INTRODUCTION: 3,
  RISK_MANAGEMENT: 4,
  FIRST_STRATEGY: 5,
  BACKTESTING: 6,
  PRACTICE_MODE: 7,
  LIVE_TRADING: 8,
  COMPLETED: 9
} as const;

export const PERFORMANCE_METRICS = {
  TOTAL_RETURN: 'totalReturn',
  ANNUALIZED_RETURN: 'annualizedReturn',
  SHARPE_RATIO: 'sharpeRatio',
  SORTINO_RATIO: 'sortinoRatio',
  MAX_DRAWDOWN: 'maxDrawdown',
  WIN_RATE: 'winRate',
  PROFIT_FACTOR: 'profitFactor',
  VOLATILITY: 'volatility'
} as const;

export const DEFAULT_PAGINATION = {
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100
} as const;

export const CHART_COLORS = {
  PRIMARY: '#3B82F6',
  SUCCESS: '#10B981',
  DANGER: '#EF4444',
  WARNING: '#F59E0B',
  INFO: '#6366F1',
  SECONDARY: '#6B7280'
} as const;

export const BREAKPOINTS = {
  SM: '640px',
  MD: '768px',
  LG: '1024px',
  XL: '1280px',
  '2XL': '1536px'
} as const;

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'Internal server error',
  NETWORK_ERROR: 'Network connection error',
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_EXISTS: 'Email already exists',
  STRATEGY_NOT_FOUND: 'Strategy not found',
  INSUFFICIENT_FUNDS: 'Insufficient funds for trade',
  RISK_LIMIT_EXCEEDED: 'Risk limit exceeded'
} as const;