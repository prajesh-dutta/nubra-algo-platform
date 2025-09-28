import { 
  validateUserProfile, 
  validateTradingStrategy, 
  validateTrade, 
  validateLogin, 
  validateRegister 
} from '../validation';
import { UserProfile, TradingStrategy, Trade } from '../../types';

describe('Validation Utils', () => {
  describe('validateUserProfile', () => {
    const validProfile: Partial<UserProfile> = {
      userId: 'user-123',
      email: 'test@example.com',
      tradingExperience: 'intermediate',
      riskTolerance: 'moderate',
      tradingGoals: ['growth', 'income'],
      preferredInstruments: ['AAPL', 'GOOGL'],
      availableCapital: 10000,
      tradingTimeframe: 'day',
      onboardingProgress: {
        currentStep: 3,
        completedModules: ['basics', 'risk'],
        practiceHours: 5
      }
    };

    it('should validate a correct user profile', () => {
      const result = validateUserProfile(validProfile);
      expect(result.error).toBeUndefined();
    });

    it('should reject invalid email', () => {
      const invalidProfile = { ...validProfile, email: 'invalid-email' };
      const result = validateUserProfile(invalidProfile);
      expect(result.error).toBeDefined();
    });

    it('should reject invalid trading experience', () => {
      const invalidProfile = { ...validProfile, tradingExperience: 'invalid' as any };
      const result = validateUserProfile(invalidProfile);
      expect(result.error).toBeDefined();
    });

    it('should reject negative available capital', () => {
      const invalidProfile = { ...validProfile, availableCapital: -1000 };
      const result = validateUserProfile(invalidProfile);
      expect(result.error).toBeDefined();
    });

    it('should reject invalid risk tolerance', () => {
      const invalidProfile = { ...validProfile, riskTolerance: 'invalid' as any };
      const result = validateUserProfile(invalidProfile);
      expect(result.error).toBeDefined();
    });
  });

  describe('validateTradingStrategy', () => {
    const validStrategy: Partial<TradingStrategy> = {
      strategyId: 'strategy-123',
      name: 'Test Strategy',
      description: 'A test trading strategy',
      createdBy: 'user-123',
      isPublic: false,
      components: {
        indicators: [{
          id: 'ind-1',
          type: 'sma',
          parameters: { period: 20 },
          name: 'SMA 20'
        }],
        conditions: [{
          id: 'cond-1',
          type: 'price_above',
          parameters: { value: 100 },
          name: 'Price above 100'
        }],
        actions: [{
          id: 'act-1',
          type: 'buy',
          parameters: { quantity: 100 },
          name: 'Buy 100 shares'
        }],
        riskControls: [{
          id: 'risk-1',
          type: 'max_position_size',
          parameters: { maxSize: 1000 },
          name: 'Max position 1000'
        }]
      },
      status: 'draft'
    };

    it('should validate a correct trading strategy', () => {
      const result = validateTradingStrategy(validStrategy);
      expect(result.error).toBeUndefined();
    });

    it('should reject strategy with short name', () => {
      const invalidStrategy = { ...validStrategy, name: 'AB' };
      const result = validateTradingStrategy(invalidStrategy);
      expect(result.error).toBeDefined();
    });

    it('should reject strategy with invalid status', () => {
      const invalidStrategy = { ...validStrategy, status: 'invalid' as any };
      const result = validateTradingStrategy(invalidStrategy);
      expect(result.error).toBeDefined();
    });

    it('should reject strategy with invalid indicator type', () => {
      const invalidStrategy = {
        ...validStrategy,
        components: {
          ...validStrategy.components!,
          indicators: [{
            id: 'ind-1',
            type: 'invalid' as any,
            parameters: {},
            name: 'Invalid indicator'
          }]
        }
      };
      const result = validateTradingStrategy(invalidStrategy);
      expect(result.error).toBeDefined();
    });
  });

  describe('validateTrade', () => {
    const validTrade: Partial<Trade> = {
      tradeId: 'trade-123',
      strategyId: 'strategy-123',
      instrument: 'AAPL',
      side: 'buy',
      quantity: 100,
      entryPrice: 150.50,
      entryTime: new Date(),
      fees: 1.50,
      tags: ['momentum', 'breakout'],
      status: 'open'
    };

    it('should validate a correct trade', () => {
      const result = validateTrade(validTrade);
      expect(result.error).toBeUndefined();
    });

    it('should reject trade with negative quantity', () => {
      const invalidTrade = { ...validTrade, quantity: -100 };
      const result = validateTrade(invalidTrade);
      expect(result.error).toBeDefined();
    });

    it('should reject trade with negative entry price', () => {
      const invalidTrade = { ...validTrade, entryPrice: -150 };
      const result = validateTrade(invalidTrade);
      expect(result.error).toBeDefined();
    });

    it('should reject trade with invalid side', () => {
      const invalidTrade = { ...validTrade, side: 'invalid' as any };
      const result = validateTrade(invalidTrade);
      expect(result.error).toBeDefined();
    });

    it('should reject trade with negative fees', () => {
      const invalidTrade = { ...validTrade, fees: -1 };
      const result = validateTrade(invalidTrade);
      expect(result.error).toBeDefined();
    });
  });

  describe('validateLogin', () => {
    it('should validate correct login data', () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };
      const result = validateLogin(loginData);
      expect(result.error).toBeUndefined();
    });

    it('should reject invalid email', () => {
      const loginData = {
        email: 'invalid-email',
        password: 'password123'
      };
      const result = validateLogin(loginData);
      expect(result.error).toBeDefined();
    });

    it('should reject short password', () => {
      const loginData = {
        email: 'test@example.com',
        password: '123'
      };
      const result = validateLogin(loginData);
      expect(result.error).toBeDefined();
    });

    it('should reject missing email', () => {
      const loginData = {
        password: 'password123'
      };
      const result = validateLogin(loginData);
      expect(result.error).toBeDefined();
    });
  });

  describe('validateRegister', () => {
    const validRegisterData = {
      email: 'test@example.com',
      password: 'TestPassword123!',
      firstName: 'John',
      lastName: 'Doe'
    };

    it('should validate correct registration data', () => {
      const result = validateRegister(validRegisterData);
      expect(result.error).toBeUndefined();
    });

    it('should reject weak password', () => {
      const invalidData = { ...validRegisterData, password: 'weak' };
      const result = validateRegister(invalidData);
      expect(result.error).toBeDefined();
    });

    it('should reject short first name', () => {
      const invalidData = { ...validRegisterData, firstName: 'A' };
      const result = validateRegister(invalidData);
      expect(result.error).toBeDefined();
    });

    it('should reject long last name', () => {
      const invalidData = { 
        ...validRegisterData, 
        lastName: 'A'.repeat(51) 
      };
      const result = validateRegister(invalidData);
      expect(result.error).toBeDefined();
    });

    it('should reject invalid email format', () => {
      const invalidData = { ...validRegisterData, email: 'not-an-email' };
      const result = validateRegister(invalidData);
      expect(result.error).toBeDefined();
    });
  });
});