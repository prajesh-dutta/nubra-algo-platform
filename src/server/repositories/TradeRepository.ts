import { PoolClient } from 'pg';
import { BaseRepository } from './BaseRepository';
import { Trade, PaginatedResponse } from '../../shared/types';
import { transformTrade, transformTradeToDb } from '../../shared/utils/dataTransforms';

interface DbTrade {
  trade_id: string;
  strategy_id: string | null;
  user_id: string;
  instrument: string;
  side: 'buy' | 'sell';
  quantity: number;
  entry_price: number;
  exit_price: number | null;
  entry_time: Date;
  exit_time: Date | null;
  pnl: number | null;
  fees: number;
  tags: string; // JSON string
  status: 'open' | 'closed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export class TradeRepository extends BaseRepository<DbTrade> {
  constructor() {
    super('trades', 'trade_id');
  }

  /**
   * Create a new trade
   */
  async createTrade(tradeData: Partial<Trade> & { userId: string }, client?: PoolClient): Promise<Trade> {
    const dbData = {
      ...transformTradeToDb(tradeData),
      user_id: tradeData.userId
    };
    
    const result = await this.create(dbData, client);
    return transformTrade(result);
  }

  /**
   * Update a trade
   */
  async updateTrade(tradeId: string, updates: Partial<Trade>, client?: PoolClient): Promise<Trade | null> {
    const dbUpdates = transformTradeToDb(updates);
    const result = await this.update(tradeId, dbUpdates, client);
    
    if (!result) return null;
    return transformTrade(result);
  }

  /**
   * Get trade by ID with transformed data
   */
  async getTrade(tradeId: string, client?: PoolClient): Promise<Trade | null> {
    const result = await this.findById(tradeId, client);
    if (!result) return null;
    return transformTrade(result);
  }

  /**
   * Get trades by user ID
   */
  async getTradesByUser(
    userId: string,
    page: number = 1,
    limit: number = 20,
    status?: 'open' | 'closed' | 'cancelled',
    client?: PoolClient
  ): Promise<PaginatedResponse<Trade>> {
    const { offset } = { offset: (page - 1) * limit };
    
    let whereClause = 'WHERE user_id = $1';
    let params: any[] = [userId];

    if (status) {
      whereClause += ' AND status = $2';
      params.push(status);
    }

    const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
    const dataQuery = `
      SELECT * FROM ${this.tableName} 
      ${whereClause} 
      ORDER BY entry_time DESC 
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);

    try {
      const [countResult, dataResult] = await Promise.all([
        this.executeQuery<{ total: string }>(countQuery, params.slice(0, -2), client),
        this.executeQuery<DbTrade>(dataQuery, params, client)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      return {
        data: dataResult.rows.map(transformTrade),
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    } catch (error) {
      console.error('Error getting trades by user:', error);
      throw error;
    }
  }

  /**
   * Get trades by strategy ID
   */
  async getTradesByStrategy(
    strategyId: string,
    page: number = 1,
    limit: number = 20,
    client?: PoolClient
  ): Promise<PaginatedResponse<Trade>> {
    const { offset } = { offset: (page - 1) * limit };

    const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} WHERE strategy_id = $1`;
    const dataQuery = `
      SELECT * FROM ${this.tableName} 
      WHERE strategy_id = $1 
      ORDER BY entry_time DESC 
      LIMIT $2 OFFSET $3
    `;

    try {
      const [countResult, dataResult] = await Promise.all([
        this.executeQuery<{ total: string }>(countQuery, [strategyId], client),
        this.executeQuery<DbTrade>(dataQuery, [strategyId, limit, offset], client)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      return {
        data: dataResult.rows.map(transformTrade),
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    } catch (error) {
      console.error('Error getting trades by strategy:', error);
      throw error;
    }
  }

  /**
   * Get open trades for a user
   */
  async getOpenTrades(userId: string, client?: PoolClient): Promise<Trade[]> {
    const trades = await this.findBy(
      { user_id: userId, status: 'open' },
      { orderBy: 'entry_time', direction: 'DESC' },
      client
    );
    
    return trades.map(transformTrade);
  }

  /**
   * Close a trade
   */
  async closeTrade(
    tradeId: string,
    exitPrice: number,
    exitTime: Date = new Date(),
    client?: PoolClient
  ): Promise<Trade | null> {
    const trade = await this.findById(tradeId, client);
    if (!trade || trade.status !== 'open') {
      return null;
    }

    // Calculate P&L
    const quantity = trade.quantity;
    const entryPrice = trade.entry_price;
    const pnl = trade.side === 'buy' 
      ? (exitPrice - entryPrice) * quantity - trade.fees
      : (entryPrice - exitPrice) * quantity - trade.fees;

    const updates = {
      exit_price: exitPrice,
      exit_time: exitTime,
      pnl,
      status: 'closed' as const
    };

    const result = await this.update(tradeId, updates, client);
    if (!result) return null;
    
    return transformTrade(result);
  }

  /**
   * Cancel a trade
   */
  async cancelTrade(tradeId: string, client?: PoolClient): Promise<boolean> {
    const result = await this.update(tradeId, { status: 'cancelled' } as any, client);
    return result !== null;
  }

  /**
   * Get trades by instrument
   */
  async getTradesByInstrument(
    instrument: string,
    userId?: string,
    page: number = 1,
    limit: number = 20,
    client?: PoolClient
  ): Promise<PaginatedResponse<Trade>> {
    const { offset } = { offset: (page - 1) * limit };
    
    let whereClause = 'WHERE instrument = $1';
    let params: any[] = [instrument];

    if (userId) {
      whereClause += ' AND user_id = $2';
      params.push(userId);
    }

    const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
    const dataQuery = `
      SELECT * FROM ${this.tableName} 
      ${whereClause} 
      ORDER BY entry_time DESC 
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);

    try {
      const [countResult, dataResult] = await Promise.all([
        this.executeQuery<{ total: string }>(countQuery, params.slice(0, -2), client),
        this.executeQuery<DbTrade>(dataQuery, params, client)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      return {
        data: dataResult.rows.map(transformTrade),
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    } catch (error) {
      console.error('Error getting trades by instrument:', error);
      throw error;
    }
  }

  /**
   * Get trades within date range
   */
  async getTradesByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date,
    client?: PoolClient
  ): Promise<Trade[]> {
    const query = `
      SELECT * FROM ${this.tableName} 
      WHERE user_id = $1 
      AND entry_time >= $2 
      AND entry_time <= $3 
      ORDER BY entry_time DESC
    `;

    try {
      const result = await this.executeQuery<DbTrade>(query, [userId, startDate, endDate], client);
      return result.rows.map(transformTrade);
    } catch (error) {
      console.error('Error getting trades by date range:', error);
      throw error;
    }
  }

  /**
   * Get trade performance metrics for a user
   */
  async getTradePerformanceMetrics(userId: string, client?: PoolClient) {
    const query = `
      SELECT 
        COUNT(*) as total_trades,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed_trades,
        COUNT(CASE WHEN status = 'open' THEN 1 END) as open_trades,
        COUNT(CASE WHEN pnl > 0 THEN 1 END) as winning_trades,
        COUNT(CASE WHEN pnl < 0 THEN 1 END) as losing_trades,
        SUM(CASE WHEN pnl IS NOT NULL THEN pnl ELSE 0 END) as total_pnl,
        AVG(CASE WHEN pnl IS NOT NULL THEN pnl ELSE 0 END) as avg_pnl,
        MAX(pnl) as best_trade,
        MIN(pnl) as worst_trade,
        SUM(fees) as total_fees
      FROM ${this.tableName} 
      WHERE user_id = $1
    `;

    try {
      const result = await this.executeQuery(query, [userId], client);
      return result.rows[0];
    } catch (error) {
      console.error('Error getting trade performance metrics:', error);
      throw error;
    }
  }

  /**
   * Get trade performance metrics for a strategy
   */
  async getStrategyPerformanceMetrics(strategyId: string, client?: PoolClient) {
    const query = `
      SELECT 
        COUNT(*) as total_trades,
        COUNT(CASE WHEN status = 'closed' THEN 1 END) as closed_trades,
        COUNT(CASE WHEN pnl > 0 THEN 1 END) as winning_trades,
        COUNT(CASE WHEN pnl < 0 THEN 1 END) as losing_trades,
        SUM(CASE WHEN pnl IS NOT NULL THEN pnl ELSE 0 END) as total_pnl,
        AVG(CASE WHEN pnl IS NOT NULL THEN pnl ELSE 0 END) as avg_pnl,
        MAX(pnl) as best_trade,
        MIN(pnl) as worst_trade,
        SUM(fees) as total_fees,
        AVG(EXTRACT(EPOCH FROM (exit_time - entry_time))/3600) as avg_hold_hours
      FROM ${this.tableName} 
      WHERE strategy_id = $1 
      AND status = 'closed'
    `;

    try {
      const result = await this.executeQuery(query, [strategyId], client);
      return result.rows[0];
    } catch (error) {
      console.error('Error getting strategy performance metrics:', error);
      throw error;
    }
  }

  /**
   * Get most traded instruments for a user
   */
  async getMostTradedInstruments(userId: string, limit: number = 10, client?: PoolClient) {
    const query = `
      SELECT 
        instrument,
        COUNT(*) as trade_count,
        SUM(CASE WHEN pnl IS NOT NULL THEN pnl ELSE 0 END) as total_pnl,
        AVG(CASE WHEN pnl IS NOT NULL THEN pnl ELSE 0 END) as avg_pnl
      FROM ${this.tableName} 
      WHERE user_id = $1 
      GROUP BY instrument 
      ORDER BY trade_count DESC 
      LIMIT $2
    `;

    try {
      const result = await this.executeQuery(query, [userId, limit], client);
      return result.rows;
    } catch (error) {
      console.error('Error getting most traded instruments:', error);
      throw error;
    }
  }

  /**
   * Get daily P&L for a user within date range
   */
  async getDailyPnL(userId: string, startDate: Date, endDate: Date, client?: PoolClient) {
    const query = `
      SELECT 
        DATE(entry_time) as trade_date,
        SUM(CASE WHEN pnl IS NOT NULL THEN pnl ELSE 0 END) as daily_pnl,
        COUNT(*) as trade_count
      FROM ${this.tableName} 
      WHERE user_id = $1 
      AND entry_time >= $2 
      AND entry_time <= $3 
      GROUP BY DATE(entry_time) 
      ORDER BY trade_date DESC
    `;

    try {
      const result = await this.executeQuery(query, [userId, startDate, endDate], client);
      return result.rows;
    } catch (error) {
      console.error('Error getting daily P&L:', error);
      throw error;
    }
  }
}