import { TradingStrategy, BacktestResult, Trade } from '../../shared/types';
import { generateId, calculatePerformanceMetrics } from '../../shared/utils/helpers';

interface MarketDataPoint {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface BacktestConfig {
  startDate: Date;
  endDate: Date;
  initialCapital: number;
  commission: number;
  slippage: number;
}

interface Position {
  instrument: string;
  quantity: number;
  entryPrice: number;
  entryTime: Date;
  stopLoss?: number;
  takeProfit?: number;
}

export class BacktestingService {
  private marketData: Map<string, MarketDataPoint[]> = new Map();

  constructor() {
    this.initializeMarketData();
  }

  /**
   * Run backtest for a trading strategy
   */
  async runBacktest(
    strategy: TradingStrategy,
    config: BacktestConfig
  ): Promise<BacktestResult> {
    try {
      const trades: Trade[] = [];
      const equityCurve: { date: Date; value: number }[] = [];
      let currentCapital = config.initialCapital;
      let positions: Position[] = [];
      
      // Get market data for the backtest period
      const dataPoints = this.getMarketDataForPeriod(
        'AAPL', // Default instrument for demo
        config.startDate,
        config.endDate
      );

      // Initialize indicators
      const indicators = this.initializeIndicators(strategy, dataPoints);

      // Process each data point
      for (let i = 0; i < dataPoints.length; i++) {
        const currentData = dataPoints[i];
        const currentIndicators = this.calculateIndicators(indicators, dataPoints, i);

        // Check conditions
        const conditionsMet = this.evaluateConditions(
          strategy.components.conditions,
          currentData,
          currentIndicators,
          i
        );

        // Execute actions if conditions are met
        if (conditionsMet) {
          const newTrades = await this.executeActions(
            strategy.components.actions,
            currentData,
            positions,
            currentCapital,
            config
          );

          trades.push(...newTrades);
          
          // Update positions and capital
          newTrades.forEach(trade => {
            if (trade.side === 'buy') {
              positions.push({
                instrument: trade.instrument,
                quantity: trade.quantity,
                entryPrice: trade.entryPrice,
                entryTime: trade.entryTime
              });
              currentCapital -= trade.quantity * trade.entryPrice + trade.fees;
            } else {
              // Close position
              const positionIndex = positions.findIndex(p => p.instrument === trade.instrument);
              if (positionIndex >= 0) {
                positions.splice(positionIndex, 1);
                currentCapital += trade.quantity * trade.entryPrice - trade.fees;
              }
            }
          });
        }

        // Apply risk controls
        const riskActions = this.applyRiskControls(
          strategy.components.riskControls,
          positions,
          currentCapital,
          config.initialCapital
        );

        if (riskActions.stopTrading) {
          break;
        }

        // Record equity curve point
        const portfolioValue = this.calculatePortfolioValue(positions, currentData, currentCapital);
        equityCurve.push({
          date: currentData.timestamp,
          value: portfolioValue
        });
      }

      // Close any remaining positions at the end
      const finalData = dataPoints[dataPoints.length - 1];
      positions.forEach(position => {
        const closeTrade: Trade = {
          tradeId: generateId(),
          strategyId: strategy.strategyId,
          instrument: position.instrument,
          side: 'sell',
          quantity: position.quantity,
          entryPrice: position.entryPrice,
          exitPrice: finalData.close,
          entryTime: position.entryTime,
          exitTime: finalData.timestamp,
          pnl: (finalData.close - position.entryPrice) * position.quantity,
          fees: config.commission,
          tags: ['backtest', 'forced_close'],
          status: 'closed'
        };
        trades.push(closeTrade);
      });

      // Calculate performance metrics
      const metrics = this.calculateBacktestMetrics(trades, config.initialCapital, equityCurve);

      return {
        strategyId: strategy.strategyId,
        period: {
          start: config.startDate,
          end: config.endDate
        },
        metrics,
        trades,
        equityCurve
      };

    } catch (error) {
      console.error('Backtest execution error:', error);
      throw error;
    }
  }

  /**
   * Initialize market data (mock data for demo)
   */
  private initializeMarketData() {
    // Generate mock market data for AAPL
    const data: MarketDataPoint[] = [];
    const startDate = new Date('2023-01-01');
    const endDate = new Date('2024-01-01');
    let currentPrice = 150;

    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      if (date.getDay() !== 0 && date.getDay() !== 6) { // Skip weekends
        const volatility = 0.02;
        const change = (Math.random() - 0.5) * volatility * currentPrice;
        const open = currentPrice;
        const close = currentPrice + change;
        const high = Math.max(open, close) + Math.random() * 2;
        const low = Math.min(open, close) - Math.random() * 2;
        const volume = Math.floor(Math.random() * 1000000) + 500000;

        data.push({
          timestamp: new Date(date),
          open,
          high,
          low,
          close,
          volume
        });

        currentPrice = close;
      }
    }

    this.marketData.set('AAPL', data);
  }

  /**
   * Get market data for a specific period
   */
  private getMarketDataForPeriod(
    instrument: string,
    startDate: Date,
    endDate: Date
  ): MarketDataPoint[] {
    const data = this.marketData.get(instrument) || [];
    return data.filter(point => 
      point.timestamp >= startDate && point.timestamp <= endDate
    );
  }

  /**
   * Initialize indicators for the strategy
   */
  private initializeIndicators(strategy: TradingStrategy, data: MarketDataPoint[]) {
    const indicators: Record<string, number[]> = {};

    strategy.components.indicators.forEach(indicator => {
      switch (indicator.type) {
        case 'sma':
          indicators[`sma_${indicator.parameters.period}`] = this.calculateSMA(
            data.map(d => d.close),
            Number(indicator.parameters.period)
          );
          break;
        case 'ema':
          indicators[`ema_${indicator.parameters.period}`] = this.calculateEMA(
            data.map(d => d.close),
            Number(indicator.parameters.period)
          );
          break;
        case 'rsi':
          indicators[`rsi_${indicator.parameters.period}`] = this.calculateRSI(
            data.map(d => d.close),
            Number(indicator.parameters.period)
          );
          break;
        case 'macd':
          const macd = this.calculateMACD(
            data.map(d => d.close),
            Number(indicator.parameters.fastPeriod),
            Number(indicator.parameters.slowPeriod),
            Number(indicator.parameters.signalPeriod)
          );
          indicators['macd_line'] = macd.macdLine;
          indicators['macd_signal'] = macd.signalLine;
          indicators['macd_histogram'] = macd.histogram;
          break;
      }
    });

    return indicators;
  }

  /**
   * Calculate current indicator values
   */
  private calculateIndicators(
    indicators: Record<string, number[]>,
    data: MarketDataPoint[],
    currentIndex: number
  ): Record<string, number> {
    const current: Record<string, number> = {};
    
    Object.entries(indicators).forEach(([key, values]) => {
      if (currentIndex < values.length) {
        current[key] = values[currentIndex];
      }
    });

    return current;
  }

  /**
   * Evaluate strategy conditions
   */
  private evaluateConditions(
    conditions: any[],
    currentData: MarketDataPoint,
    indicators: Record<string, number>,
    currentIndex: number
  ): boolean {
    if (conditions.length === 0) return false;

    return conditions.every(condition => {
      switch (condition.type) {
        case 'price_above':
          return currentData.close > Number(condition.parameters.value);
        case 'price_below':
          return currentData.close < Number(condition.parameters.value);
        case 'indicator_cross':
          // Simplified crossover logic
          const ind1 = indicators[condition.parameters.indicator1];
          const ind2 = indicators[condition.parameters.indicator2];
          if (ind1 !== undefined && ind2 !== undefined) {
            return condition.parameters.direction === 'above' ? ind1 > ind2 : ind1 < ind2;
          }
          return false;
        case 'volume_threshold':
          const threshold = Number(condition.parameters.threshold);
          return condition.parameters.comparison === 'above' 
            ? currentData.volume > threshold 
            : currentData.volume < threshold;
        default:
          return true;
      }
    });
  }

  /**
   * Execute trading actions
   */
  private async executeActions(
    actions: any[],
    currentData: MarketDataPoint,
    positions: Position[],
    currentCapital: number,
    config: BacktestConfig
  ): Promise<Trade[]> {
    const trades: Trade[] = [];

    for (const action of actions) {
      switch (action.type) {
        case 'buy':
          if (currentCapital > 0) {
            const quantity = Number(action.parameters.quantity) || 100;
            const price = currentData.close * (1 + config.slippage); // Apply slippage
            const cost = quantity * price + config.commission;

            if (cost <= currentCapital) {
              trades.push({
                tradeId: generateId(),
                strategyId: '',
                instrument: 'AAPL',
                side: 'buy',
                quantity,
                entryPrice: price,
                entryTime: currentData.timestamp,
                fees: config.commission,
                tags: ['backtest'],
                status: 'open'
              });
            }
          }
          break;

        case 'sell':
          const position = positions.find(p => p.instrument === 'AAPL');
          if (position) {
            const price = currentData.close * (1 - config.slippage); // Apply slippage
            const pnl = (price - position.entryPrice) * position.quantity - config.commission;

            trades.push({
              tradeId: generateId(),
              strategyId: '',
              instrument: position.instrument,
              side: 'sell',
              quantity: position.quantity,
              entryPrice: position.entryPrice,
              exitPrice: price,
              entryTime: position.entryTime,
              exitTime: currentData.timestamp,
              pnl,
              fees: config.commission,
              tags: ['backtest'],
              status: 'closed'
            });
          }
          break;
      }
    }

    return trades;
  }

  /**
   * Apply risk control rules
   */
  private applyRiskControls(
    riskControls: any[],
    positions: Position[],
    currentCapital: number,
    initialCapital: number
  ): { stopTrading: boolean } {
    for (const control of riskControls) {
      switch (control.type) {
        case 'daily_loss_limit':
          const currentLoss = initialCapital - currentCapital;
          if (currentLoss > Number(control.parameters.maxLoss)) {
            return { stopTrading: true };
          }
          break;
        case 'max_position_size':
          // This would be checked before opening positions
          break;
        case 'drawdown_protection':
          const drawdown = ((initialCapital - currentCapital) / initialCapital) * 100;
          if (drawdown > Number(control.parameters.maxDrawdown)) {
            return { stopTrading: true };
          }
          break;
      }
    }

    return { stopTrading: false };
  }

  /**
   * Calculate portfolio value
   */
  private calculatePortfolioValue(
    positions: Position[],
    currentData: MarketDataPoint,
    cash: number
  ): number {
    const positionValue = positions.reduce((total, position) => {
      return total + (position.quantity * currentData.close);
    }, 0);

    return cash + positionValue;
  }

  /**
   * Calculate backtest performance metrics
   */
  private calculateBacktestMetrics(
    trades: Trade[],
    initialCapital: number,
    equityCurve: { date: Date; value: number }[]
  ) {
    const closedTrades = trades.filter(trade => trade.status === 'closed');
    const baseMetrics = calculatePerformanceMetrics(closedTrades, initialCapital);

    const finalValue = equityCurve[equityCurve.length - 1]?.value || initialCapital;
    const totalReturn = ((finalValue - initialCapital) / initialCapital) * 100;

    // Calculate additional metrics
    const returns = equityCurve.map((point, index) => {
      if (index === 0) return 0;
      return ((point.value - equityCurve[index - 1].value) / equityCurve[index - 1].value) * 100;
    }).slice(1);

    const avgReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;
    const returnStdDev = Math.sqrt(
      returns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / returns.length
    );

    const annualizedReturn = avgReturn * 252; // Assuming 252 trading days per year
    const annualizedVolatility = returnStdDev * Math.sqrt(252);
    const sharpeRatio = annualizedVolatility > 0 ? annualizedReturn / annualizedVolatility : 0;

    // Calculate Sortino ratio (downside deviation)
    const negativeReturns = returns.filter(ret => ret < 0);
    const downsideDeviation = negativeReturns.length > 0 
      ? Math.sqrt(negativeReturns.reduce((sum, ret) => sum + Math.pow(ret, 2), 0) / negativeReturns.length) * Math.sqrt(252)
      : 0;
    const sortinoRatio = downsideDeviation > 0 ? annualizedReturn / downsideDeviation : 0;

    return {
      totalReturn,
      annualizedReturn,
      sharpeRatio,
      sortinoRatio,
      maxDrawdown: baseMetrics.maxDrawdown,
      winRate: baseMetrics.winRate,
      profitFactor: baseMetrics.profitFactor,
      totalTrades: closedTrades.length
    };
  }

  // Technical indicator calculations
  private calculateSMA(prices: number[], period: number): number[] {
    const sma: number[] = [];
    for (let i = 0; i < prices.length; i++) {
      if (i < period - 1) {
        sma.push(NaN);
      } else {
        const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
        sma.push(sum / period);
      }
    }
    return sma;
  }

  private calculateEMA(prices: number[], period: number): number[] {
    const ema: number[] = [];
    const multiplier = 2 / (period + 1);
    
    for (let i = 0; i < prices.length; i++) {
      if (i === 0) {
        ema.push(prices[i]);
      } else {
        ema.push((prices[i] * multiplier) + (ema[i - 1] * (1 - multiplier)));
      }
    }
    return ema;
  }

  private calculateRSI(prices: number[], period: number): number[] {
    const rsi: number[] = [];
    const gains: number[] = [];
    const losses: number[] = [];

    for (let i = 1; i < prices.length; i++) {
      const change = prices[i] - prices[i - 1];
      gains.push(change > 0 ? change : 0);
      losses.push(change < 0 ? Math.abs(change) : 0);
    }

    for (let i = 0; i < gains.length; i++) {
      if (i < period - 1) {
        rsi.push(NaN);
      } else {
        const avgGain = gains.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
        const avgLoss = losses.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi.push(100 - (100 / (1 + rs)));
      }
    }

    return [NaN, ...rsi]; // Add NaN for first price point
  }

  private calculateMACD(
    prices: number[],
    fastPeriod: number,
    slowPeriod: number,
    signalPeriod: number
  ): { macdLine: number[]; signalLine: number[]; histogram: number[] } {
    const fastEMA = this.calculateEMA(prices, fastPeriod);
    const slowEMA = this.calculateEMA(prices, slowPeriod);
    
    const macdLine = fastEMA.map((fast, i) => fast - slowEMA[i]);
    const signalLine = this.calculateEMA(macdLine, signalPeriod);
    const histogram = macdLine.map((macd, i) => macd - signalLine[i]);

    return { macdLine, signalLine, histogram };
  }

  /**
   * Get default backtest configuration
   */
  getDefaultConfig(): BacktestConfig {
    return {
      startDate: new Date('2023-01-01'),
      endDate: new Date('2023-12-31'),
      initialCapital: 10000,
      commission: 1.0,
      slippage: 0.001 // 0.1%
    };
  }

  /**
   * Validate strategy for backtesting
   */
  validateStrategy(strategy: TradingStrategy): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!strategy.components.conditions || strategy.components.conditions.length === 0) {
      errors.push('Strategy must have at least one condition');
    }

    if (!strategy.components.actions || strategy.components.actions.length === 0) {
      errors.push('Strategy must have at least one action');
    }

    const hasBuyAction = strategy.components.actions.some(action => action.type === 'buy');
    const hasSellAction = strategy.components.actions.some(action => action.type === 'sell');

    if (!hasBuyAction && !hasSellAction) {
      errors.push('Strategy must have at least one buy or sell action');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}