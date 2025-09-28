import Joi from 'joi';
import { UserProfile, TradingStrategy, Trade } from '../types';

// User Profile Validation Schema
export const userProfileSchema = Joi.object({
  userId: Joi.string().required(),
  email: Joi.string().email().required(),
  tradingExperience: Joi.string().valid('beginner', 'intermediate', 'advanced').required(),
  riskTolerance: Joi.string().valid('conservative', 'moderate', 'aggressive').required(),
  tradingGoals: Joi.array().items(Joi.string()).required(),
  preferredInstruments: Joi.array().items(Joi.string()).required(),
  availableCapital: Joi.number().positive().required(),
  tradingTimeframe: Joi.string().valid('scalping', 'day', 'swing', 'position').required(),
  onboardingProgress: Joi.object({
    currentStep: Joi.number().integer().min(0).required(),
    completedModules: Joi.array().items(Joi.string()).required(),
    practiceHours: Joi.number().min(0).required()
  }).required()
});

// Trading Strategy Validation Schema
export const tradingStrategySchema = Joi.object({
  strategyId: Joi.string().required(),
  name: Joi.string().min(3).max(100).required(),
  description: Joi.string().max(500).required(),
  createdBy: Joi.string().required(),
  isPublic: Joi.boolean().required(),
  components: Joi.object({
    indicators: Joi.array().items(Joi.object({
      id: Joi.string().required(),
      type: Joi.string().valid('sma', 'ema', 'rsi', 'macd', 'bollinger', 'stochastic').required(),
      parameters: Joi.object().required(),
      name: Joi.string().required()
    })).required(),
    conditions: Joi.array().items(Joi.object({
      id: Joi.string().required(),
      type: Joi.string().valid('price_above', 'price_below', 'indicator_cross', 'volume_threshold').required(),
      parameters: Joi.object().required(),
      name: Joi.string().required()
    })).required(),
    actions: Joi.array().items(Joi.object({
      id: Joi.string().required(),
      type: Joi.string().valid('buy', 'sell', 'stop_loss', 'take_profit').required(),
      parameters: Joi.object().required(),
      name: Joi.string().required()
    })).required(),
    riskControls: Joi.array().items(Joi.object({
      id: Joi.string().required(),
      type: Joi.string().valid('max_position_size', 'daily_loss_limit', 'correlation_limit').required(),
      parameters: Joi.object().required(),
      name: Joi.string().required()
    })).required()
  }).required(),
  status: Joi.string().valid('draft', 'backtested', 'live', 'paused').required()
});

// Trade Validation Schema
export const tradeSchema = Joi.object({
  tradeId: Joi.string().required(),
  strategyId: Joi.string().required(),
  instrument: Joi.string().required(),
  side: Joi.string().valid('buy', 'sell').required(),
  quantity: Joi.number().positive().required(),
  entryPrice: Joi.number().positive().required(),
  exitPrice: Joi.number().positive().optional(),
  entryTime: Joi.date().required(),
  exitTime: Joi.date().optional(),
  pnl: Joi.number().optional(),
  fees: Joi.number().min(0).required(),
  tags: Joi.array().items(Joi.string()).required(),
  status: Joi.string().valid('open', 'closed', 'cancelled').required()
});

// Authentication Validation Schemas
export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required()
});

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/).required()
    .messages({
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    }),
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().min(2).max(50).required()
});

// Risk Controls Validation Schema
export const riskControlsSchema = Joi.object({
  maxDailyLoss: Joi.number().positive().required(),
  maxPositionSize: Joi.number().positive().required(),
  maxDrawdown: Joi.number().positive().max(1).required(),
  volatilityThreshold: Joi.number().positive().required(),
  correlationLimits: Joi.object({
    maxCorrelatedPositions: Joi.number().integer().positive().required(),
    correlationThreshold: Joi.number().min(-1).max(1).required()
  }).required(),
  emergencyStopConditions: Joi.object({
    marketVolatilitySpike: Joi.boolean().required(),
    connectivityLoss: Joi.boolean().required(),
    unusualPriceMovement: Joi.boolean().required()
  }).required()
});

// Validation helper functions
export const validateUserProfile = (data: Partial<UserProfile>): Joi.ValidationResult => {
  return userProfileSchema.validate(data);
};

export const validateTradingStrategy = (data: Partial<TradingStrategy>): Joi.ValidationResult => {
  return tradingStrategySchema.validate(data);
};

export const validateTrade = (data: Partial<Trade>): Joi.ValidationResult => {
  return tradeSchema.validate(data);
};

export const validateLogin = (data: any): Joi.ValidationResult => {
  return loginSchema.validate(data);
};

export const validateRegister = (data: any): Joi.ValidationResult => {
  return registerSchema.validate(data);
};