import { TradeRepository } from '../repositories/TradeRepository';
import { UserRepository } from '../repositories/UserRepository';
import { TradingAnalysis, Trade, UserProfile } from '../../shared/types';
import { calculatePerformanceMetrics } from '../../shared/utils/helpers';
import { generateId } from '../../shared/utils/helpers';

export class TradingAnalysisService {
  private tradeRepository: TradeRepository;
  private userRepository: UserRepository;

  constructor() {
    this.tradeRepository = new TradeRepository();
    this.userRepository = new UserRepository();
  }

  /**
   * Analyze user's trading patterns and generate insights
   */
  async analyzeUserTradingPatterns(userId: string): Promise<TradingAnalysis> {
    try {
      // Get user's trading history
      const trades = await this.getUserTrades(userId);
      
      // Get user profile for additional context
      const userProfile = await this.userRepository.getUserWithProfile(userId);
      
      if (!userProfile) {
        throw new Error('User profile not found');
      }

      // Analyze trading patterns
      const tradingPatterns = this.analyzeTradingPatterns(trades);
      
      // Calculate performance metrics
      const performanceMetrics = this.calculatePerformanceMetrics(trades, userProfile.availableCapital);
      
      // Identify automation opportunities
      const automationOpportunities = this.identifyAutomationOpportunities(trades, tradingPatterns);

      const analysis: TradingAnalysis = {
        userId,
        analysisDate: new Date(),
        tradingPatterns,
        performanceMetrics,
        automationOpportunities
      };

      return analysis;
    } catch (error) {
      console.error('Error analyzing trading patterns:', error);
      throw error;
    }
  }

  /**
   * Get user's trading history for analysis
   */
  private async getUserTrades(userId: string, limit: number = 1000): Promise<Trade[]> {
    // Get recent trades for analysis
    const result = await this.tradeRepository.getTradesByUser(userId, 1, limit);
    return result.data;
  }

  /**
   * Analyze trading patterns from trade history
   */
  private analyzeTradingPatterns(trades: Trade[]) {
    const closedTrades = trades.filter(trade => trade.status === 'closed');
    
    if (closedTrades.length === 0) {
      return {
        frequentTimeframes: [],
        commonInstruments: [],
        averageHoldTime: 0,
        riskTolerance: 'medium' as const
      };
    }

    // Analyze frequent timeframes based on hold times
    const frequentTimeframes = this.analyzeTimeframes(closedTrades);
    
    // Find most commonly traded instruments
    const commonInstruments = this.analyzeInstruments(closedTrades);
    
    // Calculate average hold time
    const averageHoldTime = this.calculateAverageHoldTime(closedTrades);
    
    // Assess risk tolerance based on trading behavior
    const riskTolerance = this.assessRiskTolerance(closedTrades);

    return {
      frequentTimeframes,
      commonInstruments,
      averageHoldTime,
      riskTolerance
    };
  }

  /**
   * Analyze timeframes based on hold times
   */
  private analyzeTimeframes(trades: Trade[]): string[] {
    const holdTimes = trades
      .filter(trade => trade.exitTime && trade.entryTime)
      .map(trade => {
        const holdTimeMs = new Date(trade.exitTime!).getTime() - new Date(trade.entryTime).getTime();
        return holdTimeMs / (1000 * 60 * 60); // Convert to hours
      });

    if (holdTimes.length === 0) return [];

    const avgHoldTime = holdTimes.reduce((sum, time) => sum + time, 0) / holdTimes.length;
    
    const timeframes: string[] = [];
    
    if (avgHoldTime < 1) {
      timeframes.push('scalping');
    } else if (avgHoldTime < 24) {
      timeframes.push('intraday');
    } else if (avgHoldTime < 168) { // 1 week
      timeframes.push('swing');
    } else {
      timeframes.push('position');
    }

    // Add secondary timeframes based on distribution
    const shortTermTrades = holdTimes.filter(time => time < 24).length;
    const mediumTermTrades = holdTimes.filter(time => time >= 24 && time < 168).length;
    const longTermTrades = holdTimes.filter(time => time >= 168).length;

    const total = holdTimes.length;
    
    if (shortTermTrades / total > 0.3 && !timeframes.includes('intraday')) {
      timeframes.push('intraday');
    }
    if (mediumTermTrades / total > 0.3 && !timeframes.includes('swing')) {
      timeframes.push('swing');
    }
    if (longTermTrades / total > 0.3 && !timeframes.includes('position')) {
      timeframes.push('position');
    }

    return timeframes;
  }

  /**
   * Analyze most commonly traded instruments
   */
  private analyzeInstruments(trades: Trade[]): string[] {
    const instrumentCounts = trades.reduce((counts, trade) => {
      counts[trade.instrument] = (counts[trade.instrument] || 0) + 1;
      return counts;
    }, {} as Record<string, number>);

    return Object.entries(instrumentCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10) // Top 10 instruments
      .map(([instrument]) => instrument);
  }

  /**
   * Calculate average hold time in hours
   */
  private calculateAverageHoldTime(trades: Trade[]): number {
    const holdTimes = trades
      .filter(trade => trade.exitTime && trade.entryTime)
      .map(trade => {
        const holdTimeMs = new Date(trade.exitTime!).getTime() - new Date(trade.entryTime).getTime();
        return holdTimeMs / (1000 * 60 * 60); // Convert to hours
      });

    if (holdTimes.length === 0) return 0;

    return holdTimes.reduce((sum, time) => sum + time, 0) / holdTimes.length;
  }

  /**
   * Assess risk tolerance based on trading behavior
   */
  private assessRiskTolerance(trades: Trade[]): 'low' | 'medium' | 'high' {
    if (trades.length === 0) return 'medium';

    // Calculate position size variance
    const positionSizes = trades.map(trade => trade.quantity * trade.entryPrice);
    const avgPositionSize = positionSizes.reduce((sum, size) => sum + size, 0) / positionSizes.length;
    const positionVariance = positionSizes.reduce((sum, size) => sum + Math.pow(size - avgPositionSize, 2), 0) / positionSizes.length;
    const positionStdDev = Math.sqrt(positionVariance);
    const positionCV = positionStdDev / avgPositionSize; // Coefficient of variation

    // Calculate win/loss ratio variance
    const pnlValues = trades.filter(trade => trade.pnl !== undefined).map(trade => trade.pnl!);
    const losses = pnlValues.filter(pnl => pnl < 0);
    const avgLoss = losses.length > 0 ? Math.abs(losses.reduce((sum, loss) => sum + loss, 0) / losses.length) : 0;

    // Risk assessment criteria
    let riskScore = 0;

    // High position size variance indicates higher risk tolerance
    if (positionCV > 0.5) riskScore += 2;
    else if (positionCV > 0.3) riskScore += 1;

    // Large average losses indicate higher risk tolerance
    if (avgLoss > avgPositionSize * 0.1) riskScore += 2;
    else if (avgLoss > avgPositionSize * 0.05) riskScore += 1;

    // Frequent trading indicates higher risk tolerance
    const avgHoldTime = this.calculateAverageHoldTime(trades);
    if (avgHoldTime < 4) riskScore += 2;
    else if (avgHoldTime < 24) riskScore += 1;

    if (riskScore >= 4) return 'high';
    if (riskScore >= 2) return 'medium';
    return 'low';
  }

  /**
   * Calculate performance metrics
   */
  private calculatePerformanceMetrics(trades: Trade[], initialCapital: number) {
    const closedTrades = trades.filter(trade => trade.status === 'closed' && trade.pnl !== undefined);
    
    if (closedTrades.length === 0) {
      return {
        totalReturn: 0,
        sharpeRatio: 0,
        maxDrawdown: 0,
        winRate: 0
      };
    }

    const metrics = calculatePerformanceMetrics(closedTrades, initialCapital);
    
    return {
      totalReturn: metrics.totalReturn,
      sharpeRatio: metrics.sharpeRatio,
      maxDrawdown: metrics.maxDrawdown,
      winRate: metrics.winRate
    };
  }

  /**
   * Identify automation opportunities based on trading patterns
   */
  private identifyAutomationOpportunities(trades: Trade[], patterns: any) {
    const opportunities = [];

    // Repetitive time-based patterns
    if (this.hasRepetitiveTimePatterns(trades)) {
      opportunities.push({
        patternType: 'time_based',
        description: 'You tend to trade at similar times. This could be automated with time-based triggers.',
        potentialImprovement: 15
      });
    }

    // Consistent instrument focus
    if (patterns.commonInstruments.length <= 5 && trades.length > 20) {
      opportunities.push({
        patternType: 'instrument_focus',
        description: 'You focus on a small set of instruments. Automated strategies could monitor these continuously.',
        potentialImprovement: 20
      });
    }

    // Consistent hold times
    if (this.hasConsistentHoldTimes(trades)) {
      opportunities.push({
        patternType: 'hold_time_consistency',
        description: 'Your hold times are consistent. Automated exit strategies could optimize timing.',
        potentialImprovement: 12
      });
    }

    // Risk management patterns
    if (this.hasRiskManagementPatterns(trades)) {
      opportunities.push({
        patternType: 'risk_management',
        description: 'You show consistent risk management. This could be automated with stop-losses and position sizing.',
        potentialImprovement: 25
      });
    }

    // Technical analysis patterns
    if (this.hasTechnicalAnalysisPatterns(trades)) {
      opportunities.push({
        patternType: 'technical_analysis',
        description: 'Your trades show technical patterns. Indicator-based strategies could automate entry/exit signals.',
        potentialImprovement: 18
      });
    }

    return opportunities;
  }

  /**
   * Check for repetitive time-based trading patterns
   */
  private hasRepetitiveTimePatterns(trades: Trade[]): boolean {
    if (trades.length < 10) return false;

    const tradingHours = trades.map(trade => new Date(trade.entryTime).getHours());
    const hourCounts = tradingHours.reduce((counts, hour) => {
      counts[hour] = (counts[hour] || 0) + 1;
      return counts;
    }, {} as Record<number, number>);

    // Check if more than 60% of trades happen in the same 3-hour window
    const sortedHours = Object.entries(hourCounts).sort(([, a], [, b]) => b - a);
    const topThreeHours = sortedHours.slice(0, 3);
    const topThreeCount = topThreeHours.reduce((sum, [, count]) => sum + count, 0);

    return topThreeCount / trades.length > 0.6;
  }

  /**
   * Check for consistent hold times
   */
  private hasConsistentHoldTimes(trades: Trade[]): boolean {
    const closedTrades = trades.filter(trade => trade.exitTime && trade.entryTime);
    if (closedTrades.length < 5) return false;

    const holdTimes = closedTrades.map(trade => {
      const holdTimeMs = new Date(trade.exitTime!).getTime() - new Date(trade.entryTime).getTime();
      return holdTimeMs / (1000 * 60 * 60); // Convert to hours
    });

    const avgHoldTime = holdTimes.reduce((sum, time) => sum + time, 0) / holdTimes.length;
    const variance = holdTimes.reduce((sum, time) => sum + Math.pow(time - avgHoldTime, 2), 0) / holdTimes.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / avgHoldTime; // Coefficient of variation

    // If coefficient of variation is low, hold times are consistent
    return cv < 0.5;
  }

  /**
   * Check for risk management patterns
   */
  private hasRiskManagementPatterns(trades: Trade[]): boolean {
    const closedTrades = trades.filter(trade => trade.status === 'closed' && trade.pnl !== undefined);
    if (closedTrades.length < 10) return false;

    const losses = closedTrades.filter(trade => trade.pnl! < 0);
    if (losses.length === 0) return false;

    // Check if losses are consistently limited (good risk management)
    const positionSizes = closedTrades.map(trade => trade.quantity * trade.entryPrice);
    const avgPositionSize = positionSizes.reduce((sum, size) => sum + size, 0) / positionSizes.length;
    
    const lossPercentages = losses.map(trade => Math.abs(trade.pnl!) / (trade.quantity * trade.entryPrice));
    const avgLossPercentage = lossPercentages.reduce((sum, pct) => sum + pct, 0) / lossPercentages.length;

    // Good risk management if average loss is less than 5% of position size
    return avgLossPercentage < 0.05;
  }

  /**
   * Check for technical analysis patterns (simplified)
   */
  private hasTechnicalAnalysisPatterns(trades: Trade[]): boolean {
    if (trades.length < 20) return false;

    // Check for patterns in entry prices relative to recent price action
    // This is a simplified check - in reality, you'd need market data
    
    // Check if trades cluster around certain price levels (support/resistance)
    const entryPrices = trades.map(trade => trade.entryPrice);
    const priceRanges = this.groupPricesByRange(entryPrices, 0.02); // 2% price ranges
    
    // If more than 40% of trades happen near similar price levels, suggests technical analysis
    const maxRangeCount = Math.max(...Object.values(priceRanges));
    return maxRangeCount / trades.length > 0.4;
  }

  /**
   * Group prices by percentage ranges
   */
  private groupPricesByRange(prices: number[], rangePercent: number): Record<string, number> {
    const ranges: Record<string, number> = {};
    
    prices.forEach(price => {
      const rangeKey = Math.floor(price / (price * rangePercent)) * (price * rangePercent);
      const key = rangeKey.toFixed(2);
      ranges[key] = (ranges[key] || 0) + 1;
    });
    
    return ranges;
  }

  /**
   * Generate trading insights and recommendations
   */
  async generateTradingInsights(userId: string): Promise<{
    insights: string[];
    recommendations: string[];
    riskAssessment: string;
  }> {
    const analysis = await this.analyzeUserTradingPatterns(userId);
    
    const insights = [];
    const recommendations = [];
    
    // Generate insights based on patterns
    if (analysis.tradingPatterns.frequentTimeframes.includes('scalping')) {
      insights.push('You prefer short-term scalping strategies with quick entries and exits.');
      recommendations.push('Consider automated scalping strategies with tight risk controls.');
    }
    
    if (analysis.tradingPatterns.commonInstruments.length <= 3) {
      insights.push(`You focus primarily on ${analysis.tradingPatterns.commonInstruments.length} instruments.`);
      recommendations.push('Specialized strategies for your preferred instruments could be highly effective.');
    }
    
    if (analysis.performanceMetrics.winRate > 60) {
      insights.push('You have a strong win rate, indicating good trade selection.');
      recommendations.push('Focus on position sizing optimization to maximize returns.');
    } else if (analysis.performanceMetrics.winRate < 40) {
      insights.push('Your win rate could be improved with better entry timing.');
      recommendations.push('Consider trend-following strategies with clear entry signals.');
    }
    
    if (analysis.performanceMetrics.maxDrawdown > 20) {
      insights.push('You experience significant drawdowns in your trading.');
      recommendations.push('Implement stricter risk management with automated stop-losses.');
    }
    
    // Risk assessment
    let riskAssessment = '';
    switch (analysis.tradingPatterns.riskTolerance) {
      case 'low':
        riskAssessment = 'Conservative trader with focus on capital preservation.';
        break;
      case 'medium':
        riskAssessment = 'Balanced approach with moderate risk tolerance.';
        break;
      case 'high':
        riskAssessment = 'Aggressive trader comfortable with higher risk for potential returns.';
        break;
    }
    
    return {
      insights,
      recommendations,
      riskAssessment
    };
  }

  /**
   * Compare user performance against benchmarks
   */
  async compareAgainstBenchmarks(userId: string): Promise<{
    userMetrics: any;
    benchmarkMetrics: any;
    comparison: string[];
  }> {
    const analysis = await this.analyzeUserTradingPatterns(userId);
    
    // Simplified benchmark data (in reality, this would come from market data)
    const benchmarkMetrics = {
      totalReturn: 8.5, // Annual market return
      sharpeRatio: 0.8,
      maxDrawdown: 15,
      winRate: 45
    };
    
    const comparison = [];
    
    if (analysis.performanceMetrics.totalReturn > benchmarkMetrics.totalReturn) {
      comparison.push('Your returns exceed market benchmarks.');
    } else {
      comparison.push('Your returns are below market benchmarks - consider diversification.');
    }
    
    if (analysis.performanceMetrics.sharpeRatio > benchmarkMetrics.sharpeRatio) {
      comparison.push('You achieve good risk-adjusted returns.');
    } else {
      comparison.push('Risk-adjusted returns could be improved with better risk management.');
    }
    
    if (analysis.performanceMetrics.maxDrawdown < benchmarkMetrics.maxDrawdown) {
      comparison.push('You maintain lower drawdowns than typical market volatility.');
    } else {
      comparison.push('Consider strategies to reduce maximum drawdown.');
    }
    
    return {
      userMetrics: analysis.performanceMetrics,
      benchmarkMetrics,
      comparison
    };
  }
}