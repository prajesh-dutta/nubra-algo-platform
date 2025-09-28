import { TradingStrategyRepository } from '../repositories/TradingStrategyRepository';
import { UserRepository } from '../repositories/UserRepository';
import { TradeRepository } from '../repositories/TradeRepository';
import { TradingAnalysisService } from './tradingAnalysisService';
import { StrategyRecommendation, TradingStrategy, UserProfile, TradingAnalysis } from '../../shared/types';
import { generateId } from '../../shared/utils/helpers';

export class StrategyRecommendationService {
  private strategyRepository: TradingStrategyRepository;
  private userRepository: UserRepository;
  private tradeRepository: TradeRepository;
  private analysisService: TradingAnalysisService;

  constructor() {
    this.strategyRepository = new TradingStrategyRepository();
    this.userRepository = new UserRepository();
    this.tradeRepository = new TradeRepository();
    this.analysisService = new TradingAnalysisService();
  }

  /**
   * Generate personalized strategy recommendations for a user
   */
  async generateRecommendations(userId: string, limit: number = 10): Promise<StrategyRecommendation[]> {
    try {
      // Get user profile and trading analysis
      const userProfile = await this.userRepository.getUserWithProfile(userId);
      if (!userProfile) {
        throw new Error('User profile not found');
      }

      const tradingAnalysis = await this.analysisService.analyzeUserTradingPatterns(userId);
      
      // Get available strategies (public strategies and user's own strategies)
      const publicStrategies = await this.strategyRepository.getPublicStrategies(1, 50);
      const userStrategies = await this.strategyRepository.getStrategiesByUser(userId, 1, 20);
      
      const allStrategies = [...publicStrategies.data, ...userStrategies.data];
      
      // Generate recommendations for each strategy
      const recommendations: StrategyRecommendation[] = [];
      
      for (const strategy of allStrategies) {
        const matchScore = await this.calculateMatchScore(userProfile, tradingAnalysis, strategy);
        
        if (matchScore > 30) { // Only recommend strategies with >30% match
          const recommendation = await this.createRecommendation(strategy, matchScore, userProfile, tradingAnalysis);
          recommendations.push(recommendation);
        }
      }
      
      // Sort by match score and return top recommendations
      return recommendations
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, limit);
        
    } catch (error) {
      console.error('Error generating strategy recommendations:', error);
      throw error;
    }
  }

  /**
   * Calculate match score between user profile and strategy
   */
  private async calculateMatchScore(
    userProfile: UserProfile, 
    analysis: TradingAnalysis, 
    strategy: TradingStrategy
  ): Promise<number> {
    let score = 0;
    
    // Risk tolerance matching (25 points)
    score += this.calculateRiskToleranceScore(userProfile, analysis, strategy);
    
    // Trading experience matching (20 points)
    score += this.calculateExperienceScore(userProfile, strategy);
    
    // Instrument preference matching (20 points)
    score += this.calculateInstrumentScore(userProfile, strategy);
    
    // Timeframe matching (15 points)
    score += this.calculateTimeframeScore(analysis, strategy);
    
    // Performance history matching (10 points)
    score += this.calculatePerformanceScore(strategy);
    
    // Capital requirements matching (10 points)
    score += this.calculateCapitalScore(userProfile, strategy);
    
    return Math.min(score, 100);
  }

  /**
   * Calculate risk tolerance compatibility score
   */
  private calculateRiskToleranceScore(
    userProfile: UserProfile, 
    analysis: TradingAnalysis, 
    strategy: TradingStrategy
  ): number {
    const userRiskLevel = this.mapRiskTolerance(userProfile.riskTolerance);
    const analysisRiskLevel = this.mapAnalysisRiskTolerance(analysis.tradingPatterns.riskTolerance);
    const strategyRiskLevel = this.assessStrategyRisk(strategy);
    
    // Average user's stated and observed risk tolerance
    const avgUserRisk = (userRiskLevel + analysisRiskLevel) / 2;
    
    const riskDifference = Math.abs(avgUserRisk - strategyRiskLevel);
    
    if (riskDifference <= 0.5) return 25;
    if (riskDifference <= 1.0) return 20;
    if (riskDifference <= 1.5) return 15;
    if (riskDifference <= 2.0) return 10;
    return 5;
  }

  /**
   * Calculate trading experience compatibility score
   */
  private calculateExperienceScore(userProfile: UserProfile, strategy: TradingStrategy): number {
    const strategyComplexity = this.assessStrategyComplexity(strategy);
    
    const experienceMap = {
      'beginner': 1,
      'intermediate': 2,
      'advanced': 3
    };
    
    const userLevel = experienceMap[userProfile.tradingExperience];
    const requiredLevel = strategyComplexity;
    
    if (userLevel >= requiredLevel) {
      return 20;
    } else if (userLevel === requiredLevel - 1) {
      return 15;
    } else if (userLevel === requiredLevel - 2) {
      return 10;
    }
    return 5;
  }

  /**
   * Calculate instrument preference matching score
   */
  private calculateInstrumentScore(userProfile: UserProfile, strategy: TradingStrategy): number {
    if (userProfile.preferredInstruments.length === 0) return 10; // Neutral score
    
    // Extract instruments from strategy components (simplified)
    const strategyInstruments = this.extractStrategyInstruments(strategy);
    
    if (strategyInstruments.length === 0) return 15; // Universal strategy
    
    const commonInstruments = userProfile.preferredInstruments.filter(
      instrument => strategyInstruments.includes(instrument)
    );
    
    const matchRatio = commonInstruments.length / Math.max(userProfile.preferredInstruments.length, strategyInstruments.length);
    
    return Math.round(matchRatio * 20);
  }

  /**
   * Calculate timeframe compatibility score
   */
  private calculateTimeframeScore(analysis: TradingAnalysis, strategy: TradingStrategy): number {
    const userTimeframes = analysis.tradingPatterns.frequentTimeframes;
    const strategyTimeframe = this.assessStrategyTimeframe(strategy);
    
    if (userTimeframes.includes(strategyTimeframe)) {
      return 15;
    }
    
    // Check for compatible timeframes
    const compatibleTimeframes = this.getCompatibleTimeframes(strategyTimeframe);
    const hasCompatible = userTimeframes.some(tf => compatibleTimeframes.includes(tf));
    
    return hasCompatible ? 10 : 5;
  }

  /**
   * Calculate performance history score
   */
  private calculatePerformanceScore(strategy: TradingStrategy): number {
    if (!strategy.backtestResults || strategy.backtestResults.length === 0) {
      return 5; // No performance data
    }
    
    const latestBacktest = strategy.backtestResults[strategy.backtestResults.length - 1];
    const metrics = latestBacktest.metrics;
    
    let score = 0;
    
    // Positive returns
    if (metrics.totalReturn > 0) score += 3;
    
    // Good Sharpe ratio
    if (metrics.sharpeRatio > 1) score += 3;
    else if (metrics.sharpeRatio > 0.5) score += 2;
    
    // Reasonable drawdown
    if (metrics.maxDrawdown < 10) score += 2;
    else if (metrics.maxDrawdown < 20) score += 1;
    
    // Good win rate
    if (metrics.winRate > 50) score += 2;
    
    return score;
  }

  /**
   * Calculate capital requirements compatibility score
   */
  private calculateCapitalScore(userProfile: UserProfile, strategy: TradingStrategy): number {
    const requiredCapital = this.estimateRequiredCapital(strategy);
    
    if (userProfile.availableCapital >= requiredCapital * 2) {
      return 10; // Plenty of capital
    } else if (userProfile.availableCapital >= requiredCapital) {
      return 8; // Sufficient capital
    } else if (userProfile.availableCapital >= requiredCapital * 0.7) {
      return 5; // Marginal capital
    }
    return 2; // Insufficient capital
  }

  /**
   * Create a strategy recommendation object
   */
  private async createRecommendation(
    strategy: TradingStrategy,
    matchScore: number,
    userProfile: UserProfile,
    analysis: TradingAnalysis
  ): Promise<StrategyRecommendation> {
    const riskLevel = this.mapStrategyRiskLevel(this.assessStrategyRisk(strategy));
    const expectedReturn = this.estimateExpectedReturn(strategy);
    const reasonsForMatch = this.generateMatchReasons(strategy, matchScore, userProfile, analysis);
    
    let backtestResults = {
      period: 'No backtest data',
      totalReturn: 0,
      sharpeRatio: 0,
      maxDrawdown: 0
    };
    
    if (strategy.backtestResults && strategy.backtestResults.length > 0) {
      const latest = strategy.backtestResults[strategy.backtestResults.length - 1];
      backtestResults = {
        period: `${latest.period.start.toISOString().split('T')[0]} to ${latest.period.end.toISOString().split('T')[0]}`,
        totalReturn: latest.metrics.totalReturn,
        sharpeRatio: latest.metrics.sharpeRatio,
        maxDrawdown: latest.metrics.maxDrawdown
      };
    }
    
    return {
      strategyId: strategy.strategyId,
      name: strategy.name,
      description: strategy.description,
      matchScore,
      riskLevel,
      expectedReturn,
      backtestResults,
      reasonsForMatch
    };
  }

  /**
   * Generate reasons why a strategy matches the user
   */
  private generateMatchReasons(
    strategy: TradingStrategy,
    matchScore: number,
    userProfile: UserProfile,
    analysis: TradingAnalysis
  ): string[] {
    const reasons: string[] = [];
    
    // Risk compatibility
    const strategyRisk = this.assessStrategyRisk(strategy);
    const userRisk = this.mapRiskTolerance(userProfile.riskTolerance);
    if (Math.abs(strategyRisk - userRisk) <= 0.5) {
      reasons.push('Risk level matches your tolerance');
    }
    
    // Experience level
    const complexity = this.assessStrategyComplexity(strategy);
    const experienceMap = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
    if (experienceMap[userProfile.tradingExperience] >= complexity) {
      reasons.push('Suitable for your experience level');
    }
    
    // Instrument focus
    const strategyInstruments = this.extractStrategyInstruments(strategy);
    const commonInstruments = userProfile.preferredInstruments.filter(
      instrument => strategyInstruments.includes(instrument)
    );
    if (commonInstruments.length > 0) {
      reasons.push(`Trades your preferred instruments: ${commonInstruments.join(', ')}`);
    }
    
    // Timeframe compatibility
    const strategyTimeframe = this.assessStrategyTimeframe(strategy);
    if (analysis.tradingPatterns.frequentTimeframes.includes(strategyTimeframe)) {
      reasons.push(`Matches your ${strategyTimeframe} trading style`);
    }
    
    // Performance
    if (strategy.backtestResults && strategy.backtestResults.length > 0) {
      const latest = strategy.backtestResults[strategy.backtestResults.length - 1];
      if (latest.metrics.totalReturn > 0) {
        reasons.push('Positive historical performance');
      }
      if (latest.metrics.sharpeRatio > 1) {
        reasons.push('Good risk-adjusted returns');
      }
    }
    
    // High match score
    if (matchScore > 80) {
      reasons.push('Excellent overall compatibility');
    } else if (matchScore > 60) {
      reasons.push('Good overall compatibility');
    }
    
    return reasons;
  }

  // Helper methods
  private mapRiskTolerance(tolerance: string): number {
    const map = { 'conservative': 1, 'moderate': 2, 'aggressive': 3 };
    return map[tolerance as keyof typeof map] || 2;
  }

  private mapAnalysisRiskTolerance(tolerance: string): number {
    const map = { 'low': 1, 'medium': 2, 'high': 3 };
    return map[tolerance as keyof typeof map] || 2;
  }

  private assessStrategyRisk(strategy: TradingStrategy): number {
    // Simplified risk assessment based on strategy components
    let riskScore = 2; // Default medium risk
    
    // Check for high-risk indicators
    const hasLeverage = strategy.components.actions.some(action => 
      action.parameters.quantity && Number(action.parameters.quantity) > 1000
    );
    if (hasLeverage) riskScore += 0.5;
    
    // Check for risk controls
    const hasStopLoss = strategy.components.riskControls.some(control => 
      control.type === 'daily_loss_limit'
    );
    if (hasStopLoss) riskScore -= 0.3;
    
    return Math.max(1, Math.min(3, riskScore));
  }

  private mapStrategyRiskLevel(riskScore: number): 'low' | 'medium' | 'high' {
    if (riskScore <= 1.5) return 'low';
    if (riskScore <= 2.5) return 'medium';
    return 'high';
  }

  private assessStrategyComplexity(strategy: TradingStrategy): number {
    const indicatorCount = strategy.components.indicators.length;
    const conditionCount = strategy.components.conditions.length;
    const actionCount = strategy.components.actions.length;
    
    const totalComponents = indicatorCount + conditionCount + actionCount;
    
    if (totalComponents <= 5) return 1; // Beginner
    if (totalComponents <= 10) return 2; // Intermediate
    return 3; // Advanced
  }

  private extractStrategyInstruments(strategy: TradingStrategy): string[] {
    // Simplified extraction - in reality, this would parse strategy components
    // For now, return common instruments
    return ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN'];
  }

  private assessStrategyTimeframe(strategy: TradingStrategy): string {
    // Simplified assessment based on strategy name and components
    const name = strategy.name.toLowerCase();
    if (name.includes('scalp')) return 'scalping';
    if (name.includes('day') || name.includes('intraday')) return 'intraday';
    if (name.includes('swing')) return 'swing';
    if (name.includes('position') || name.includes('long')) return 'position';
    return 'day'; // Default
  }

  private getCompatibleTimeframes(timeframe: string): string[] {
    const compatibility = {
      'scalping': ['intraday'],
      'intraday': ['scalping', 'swing'],
      'swing': ['intraday', 'position'],
      'position': ['swing']
    };
    return compatibility[timeframe as keyof typeof compatibility] || [];
  }

  private estimateRequiredCapital(strategy: TradingStrategy): number {
    // Simplified capital estimation
    const baseCapital = 1000;
    const complexity = this.assessStrategyComplexity(strategy);
    const risk = this.assessStrategyRisk(strategy);
    
    return baseCapital * complexity * risk;
  }

  private estimateExpectedReturn(strategy: TradingStrategy): number {
    if (strategy.backtestResults && strategy.backtestResults.length > 0) {
      const latest = strategy.backtestResults[strategy.backtestResults.length - 1];
      return latest.metrics.annualizedReturn || latest.metrics.totalReturn;
    }
    
    // Default expected return based on risk level
    const risk = this.assessStrategyRisk(strategy);
    return risk * 5; // 5%, 10%, or 15% based on risk
  }

  /**
   * Get strategy recommendations for a specific pattern type
   */
  async getRecommendationsByPattern(
    userId: string, 
    patternType: string, 
    limit: number = 5
  ): Promise<StrategyRecommendation[]> {
    const allRecommendations = await this.generateRecommendations(userId, 20);
    
    // Filter recommendations that match the pattern type
    return allRecommendations
      .filter(rec => this.matchesPatternType(rec, patternType))
      .slice(0, limit);
  }

  private matchesPatternType(recommendation: StrategyRecommendation, patternType: string): boolean {
    const name = recommendation.name.toLowerCase();
    const description = recommendation.description.toLowerCase();
    
    switch (patternType) {
      case 'time_based':
        return name.includes('time') || name.includes('schedule') || description.includes('time');
      case 'instrument_focus':
        return name.includes('stock') || name.includes('equity') || description.includes('instrument');
      case 'technical_analysis':
        return name.includes('rsi') || name.includes('sma') || name.includes('macd') || 
               description.includes('technical') || description.includes('indicator');
      case 'risk_management':
        return name.includes('risk') || name.includes('stop') || description.includes('risk');
      default:
        return true;
    }
  }
}