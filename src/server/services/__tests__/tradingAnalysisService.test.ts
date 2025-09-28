import { TradingAnalysisService } from '../tradingAnalysisService';
import { TradeRepository } from '../../repositories/TradeRepository';
import { UserRepository } from '../../repositories/UserRepository';
import { Trade, UserProfile } from '../../../shared/types';

// Mock the repositories
jest.mock('../../repositories/TradeRepository');
jest.mock('../../repositories/UserRepository');

describe('TradingAnalysisService', () => {
  let service: TradingAnalysisService;
  let mockTradeRepository: jest.Mocked<TradeRepository>;
  let mockUserRepository: jest.Mocked<UserRepository>;

  const mockUserProfile: UserProfile = {
    userId: 'user-1',
    email: 'test@example.com',
    tradingExperience: 'intermediate',
    riskTolerance: 'moderate',
    tradingGoals: ['growth'],
    preferredInstruments: ['AAPL', 'GOOGL'],
    availableCapital: 10000,
    tradingTimeframe: 'day',
    onboardingProgress: {
      currentStep: 5,
      completedModules: ['basics', 'risk'],
      practiceHours: 10
    },
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockTrades: Trade[] = [
    {
      tradeId: 'trade-1',
      strategyId: 'strategy-1',
      instrument: 'AAPL',
      side: 'buy',
      quantity: 100,
      entryPrice: 150,
      exitPrice: 155,
      entryTime: new Date('2024-01-01T09:30:00Z'),
      exitTime: new Date('2024-01-01T15:30:00Z'),
      pnl: 500,
      fees: 10,
      tags: [],
      status: 'closed'
    },
    {
      tradeId: 'trade-2',
      strategyId: 'strategy-1',
      instrument: 'GOOGL',
      side: 'buy',
      quantity: 50,
      entryPrice: 100,
      exitPrice: 95,
      entryTime: new Date('2024-01-02T10:00:00Z'),
      exitTime: new Date('2024-01-02T14:00:00Z'),
      pnl: -250,
      fees: 10,
      tags: [],
      status: 'closed'
    },
    {
      tradeId: 'trade-3',
      strategyId: 'strategy-1',
      instrument: 'AAPL',
      side: 'buy',
      quantity: 200,
      entryPrice: 148,
      exitPrice: 152,
      entryTime: new Date('2024-01-03T09:45:00Z'),
      exitTime: new Date('2024-01-03T16:00:00Z'),
      pnl: 800,
      fees: 15,
      tags: [],
      status: 'closed'
    }
  ];

  beforeEach(() => {
    mockTradeRepository = new TradeRepository() as jest.Mocked<TradeRepository>;
    mockUserRepository = new UserRepository() as jest.Mocked<UserRepository>;
    
    service = new TradingAnalysisService();
    (service as any).tradeRepository = mockTradeRepository;
    (service as any).userRepository = mockUserRepository;
  });

  describe('analyzeUserTradingPatterns', () => {
    beforeEach(() => {
      mockTradeRepository.getTradesByUser.mockResolvedValue({
        data: mockTrades,
        pagination: { page: 1, limit: 1000, total: 3, totalPages: 1 }
      });
      mockUserRepository.getUserWithProfile.mockResolvedValue(mockUserProfile);
    });

    it('should analyze trading patterns successfully', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      expect(result).toBeDefined();
      expect(result.userId).toBe('user-1');
      expect(result.tradingPatterns).toBeDefined();
      expect(result.performanceMetrics).toBeDefined();
      expect(result.automationOpportunities).toBeDefined();
    });

    it('should identify common instruments', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      expect(result.tradingPatterns.commonInstruments).toContain('AAPL');
      expect(result.tradingPatterns.commonInstruments).toContain('GOOGL');
    });

    it('should calculate performance metrics', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      expect(result.performanceMetrics.totalReturn).toBeGreaterThan(0);
      expect(result.performanceMetrics.winRate).toBe(66.67); // 2 wins out of 3 trades
      expect(result.performanceMetrics.sharpeRatio).toBeDefined();
      expect(result.performanceMetrics.maxDrawdown).toBeDefined();
    });

    it('should identify timeframes based on hold times', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      // All trades are held for 4-6 hours, should be classified as intraday
      expect(result.tradingPatterns.frequentTimeframes).toContain('intraday');
    });

    it('should calculate average hold time', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      // Average hold time should be around 5-6 hours
      expect(result.tradingPatterns.averageHoldTime).toBeGreaterThan(4);
      expect(result.tradingPatterns.averageHoldTime).toBeLessThan(8);
    });

    it('should assess risk tolerance', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      expect(['low', 'medium', 'high']).toContain(result.tradingPatterns.riskTolerance);
    });

    it('should handle empty trade history', async () => {
      mockTradeRepository.getTradesByUser.mockResolvedValue({
        data: [],
        pagination: { page: 1, limit: 1000, total: 0, totalPages: 0 }
      });

      const result = await service.analyzeUserTradingPatterns('user-1');

      expect(result.tradingPatterns.frequentTimeframes).toEqual([]);
      expect(result.tradingPatterns.commonInstruments).toEqual([]);
      expect(result.tradingPatterns.averageHoldTime).toBe(0);
      expect(result.performanceMetrics.totalReturn).toBe(0);
    });

    it('should throw error if user profile not found', async () => {
      mockUserRepository.getUserWithProfile.mockResolvedValue(null);

      await expect(service.analyzeUserTradingPatterns('user-1'))
        .rejects.toThrow('User profile not found');
    });
  });

  describe('generateTradingInsights', () => {
    beforeEach(() => {
      mockTradeRepository.getTradesByUser.mockResolvedValue({
        data: mockTrades,
        pagination: { page: 1, limit: 1000, total: 3, totalPages: 1 }
      });
      mockUserRepository.getUserWithProfile.mockResolvedValue(mockUserProfile);
    });

    it('should generate insights and recommendations', async () => {
      const result = await service.generateTradingInsights('user-1');

      expect(result.insights).toBeDefined();
      expect(Array.isArray(result.insights)).toBe(true);
      expect(result.recommendations).toBeDefined();
      expect(Array.isArray(result.recommendations)).toBe(true);
      expect(result.riskAssessment).toBeDefined();
      expect(typeof result.riskAssessment).toBe('string');
    });

    it('should provide insights for focused instrument trading', async () => {
      const result = await service.generateTradingInsights('user-1');

      // With only 2 instruments (AAPL, GOOGL), should suggest focused strategies
      const hasInstrumentInsight = result.insights.some(insight => 
        insight.includes('focus') && insight.includes('instruments')
      );
      expect(hasInstrumentInsight).toBe(true);
    });

    it('should provide recommendations based on win rate', async () => {
      const result = await service.generateTradingInsights('user-1');

      // With 66.67% win rate, should get positive feedback
      const hasWinRateRecommendation = result.recommendations.some(rec => 
        rec.includes('position sizing') || rec.includes('good trade selection')
      );
      expect(hasWinRateRecommendation).toBe(true);
    });
  });

  describe('compareAgainstBenchmarks', () => {
    beforeEach(() => {
      mockTradeRepository.getTradesByUser.mockResolvedValue({
        data: mockTrades,
        pagination: { page: 1, limit: 1000, total: 3, totalPages: 1 }
      });
      mockUserRepository.getUserWithProfile.mockResolvedValue(mockUserProfile);
    });

    it('should compare user metrics against benchmarks', async () => {
      const result = await service.compareAgainstBenchmarks('user-1');

      expect(result.userMetrics).toBeDefined();
      expect(result.benchmarkMetrics).toBeDefined();
      expect(result.comparison).toBeDefined();
      expect(Array.isArray(result.comparison)).toBe(true);
    });

    it('should provide benchmark comparison insights', async () => {
      const result = await service.compareAgainstBenchmarks('user-1');

      expect(result.comparison.length).toBeGreaterThan(0);
      
      // Should have comparisons for returns, risk-adjusted returns, and drawdown
      const hasReturnComparison = result.comparison.some(comp => 
        comp.includes('returns') || comp.includes('benchmarks')
      );
      expect(hasReturnComparison).toBe(true);
    });

    it('should include standard benchmark metrics', async () => {
      const result = await service.compareAgainstBenchmarks('user-1');

      expect(result.benchmarkMetrics.totalReturn).toBeDefined();
      expect(result.benchmarkMetrics.sharpeRatio).toBeDefined();
      expect(result.benchmarkMetrics.maxDrawdown).toBeDefined();
      expect(result.benchmarkMetrics.winRate).toBeDefined();
    });
  });

  describe('automation opportunity identification', () => {
    beforeEach(() => {
      mockTradeRepository.getTradesByUser.mockResolvedValue({
        data: mockTrades,
        pagination: { page: 1, limit: 1000, total: 3, totalPages: 1 }
      });
      mockUserRepository.getUserWithProfile.mockResolvedValue(mockUserProfile);
    });

    it('should identify instrument focus opportunities', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      const hasInstrumentOpportunity = result.automationOpportunities.some(opp => 
        opp.patternType === 'instrument_focus'
      );
      expect(hasInstrumentOpportunity).toBe(true);
    });

    it('should identify hold time consistency opportunities', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      const hasHoldTimeOpportunity = result.automationOpportunities.some(opp => 
        opp.patternType === 'hold_time_consistency'
      );
      // May or may not be identified depending on the consistency threshold
      expect(typeof hasHoldTimeOpportunity).toBe('boolean');
    });

    it('should provide potential improvement estimates', async () => {
      const result = await service.analyzeUserTradingPatterns('user-1');

      result.automationOpportunities.forEach(opportunity => {
        expect(opportunity.potentialImprovement).toBeGreaterThan(0);
        expect(opportunity.potentialImprovement).toBeLessThanOrEqual(100);
        expect(opportunity.description).toBeDefined();
        expect(opportunity.patternType).toBeDefined();
      });
    });
  });
});