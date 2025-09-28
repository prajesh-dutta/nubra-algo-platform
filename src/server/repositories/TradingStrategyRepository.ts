import { PoolClient } from 'pg';
import { BaseRepository } from './BaseRepository';
import { TradingStrategy, PaginatedResponse } from '../../shared/types';
import { transformTradingStrategy, transformTradingStrategyToDb } from '../../shared/utils/dataTransforms';

interface DbTradingStrategy {
  strategy_id: string;
  name: string;
  description: string;
  created_by: string;
  is_public: boolean;
  indicators: string; // JSON string
  conditions: string; // JSON string
  actions: string; // JSON string
  risk_controls: string; // JSON string
  backtest_results: string; // JSON string
  live_performance: string | null; // JSON string
  status: 'draft' | 'backtested' | 'live' | 'paused';
  created_at: Date;
  updated_at: Date;
}

export class TradingStrategyRepository extends BaseRepository<DbTradingStrategy> {
  constructor() {
    super('trading_strategies', 'strategy_id');
  }

  /**
   * Create a new trading strategy
   */
  async createStrategy(strategyData: Partial<TradingStrategy>, client?: PoolClient): Promise<TradingStrategy> {
    const dbData = transformTradingStrategyToDb(strategyData);
    const result = await this.create(dbData, client);
    return transformTradingStrategy(result);
  }

  /**
   * Update a trading strategy
   */
  async updateStrategy(strategyId: string, updates: Partial<TradingStrategy>, client?: PoolClient): Promise<TradingStrategy | null> {
    const dbUpdates = transformTradingStrategyToDb(updates);
    const result = await this.update(strategyId, dbUpdates, client);
    
    if (!result) return null;
    return transformTradingStrategy(result);
  }

  /**
   * Get strategy by ID with transformed data
   */
  async getStrategy(strategyId: string, client?: PoolClient): Promise<TradingStrategy | null> {
    const result = await this.findById(strategyId, client);
    if (!result) return null;
    return transformTradingStrategy(result);
  }

  /**
   * Get strategies by user ID
   */
  async getStrategiesByUser(
    userId: string,
    page: number = 1,
    limit: number = 20,
    client?: PoolClient
  ): Promise<PaginatedResponse<TradingStrategy>> {
    const { offset } = { offset: (page - 1) * limit };

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} WHERE created_by = $1`;
    const dataQuery = `
      SELECT * FROM ${this.tableName} 
      WHERE created_by = $1 
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;

    const executor = client || this;

    try {
      const [countResult, dataResult] = await Promise.all([
        this.executeQuery<{ total: string }>(countQuery, [userId], client),
        this.executeQuery<DbTradingStrategy>(dataQuery, [userId, limit, offset], client)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      return {
        data: dataResult.rows.map(transformTradingStrategy),
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    } catch (error) {
      console.error('Error getting strategies by user:', error);
      throw error;
    }
  }

  /**
   * Get public strategies
   */
  async getPublicStrategies(
    page: number = 1,
    limit: number = 20,
    client?: PoolClient
  ): Promise<PaginatedResponse<TradingStrategy>> {
    const { offset } = { offset: (page - 1) * limit };

    const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} WHERE is_public = true`;
    const dataQuery = `
      SELECT s.*, u.first_name, u.last_name 
      FROM ${this.tableName} s
      JOIN users u ON s.created_by = u.user_id
      WHERE s.is_public = true 
      ORDER BY s.created_at DESC 
      LIMIT $1 OFFSET $2
    `;

    const executor = client || this;

    try {
      const [countResult, dataResult] = await Promise.all([
        this.executeQuery<{ total: string }>(countQuery, [], client),
        this.executeQuery<DbTradingStrategy & { first_name: string; last_name: string }>(dataQuery, [limit, offset], client)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      return {
        data: dataResult.rows.map(row => ({
          ...transformTradingStrategy(row),
          creatorName: `${row.first_name} ${row.last_name}`
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    } catch (error) {
      console.error('Error getting public strategies:', error);
      throw error;
    }
  }

  /**
   * Get strategies by status
   */
  async getStrategiesByStatus(
    status: 'draft' | 'backtested' | 'live' | 'paused',
    userId?: string,
    page: number = 1,
    limit: number = 20,
    client?: PoolClient
  ): Promise<PaginatedResponse<TradingStrategy>> {
    const { offset } = { offset: (page - 1) * limit };
    
    let whereClause = 'WHERE status = $1';
    let params: any[] = [status];
    
    if (userId) {
      whereClause += ' AND created_by = $2';
      params.push(userId);
    }

    const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
    const dataQuery = `
      SELECT * FROM ${this.tableName} 
      ${whereClause} 
      ORDER BY created_at DESC 
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);

    try {
      const [countResult, dataResult] = await Promise.all([
        this.executeQuery<{ total: string }>(countQuery, params.slice(0, -2), client),
        this.executeQuery<DbTradingStrategy>(dataQuery, params, client)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      return {
        data: dataResult.rows.map(transformTradingStrategy),
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    } catch (error) {
      console.error('Error getting strategies by status:', error);
      throw error;
    }
  }

  /**
   * Update strategy status
   */
  async updateStrategyStatus(
    strategyId: string,
    status: 'draft' | 'backtested' | 'live' | 'paused',
    client?: PoolClient
  ): Promise<boolean> {
    const result = await this.update(strategyId, { status } as any, client);
    return result !== null;
  }

  /**
   * Add backtest results to strategy
   */
  async addBacktestResults(
    strategyId: string,
    backtestResults: any[],
    client?: PoolClient
  ): Promise<boolean> {
    const strategy = await this.findById(strategyId, client);
    if (!strategy) return false;

    const existingResults = JSON.parse(strategy.backtest_results || '[]');
    const updatedResults = [...existingResults, ...backtestResults];

    const result = await this.update(strategyId, {
      backtest_results: JSON.stringify(updatedResults),
      status: 'backtested'
    } as any, client);

    return result !== null;
  }

  /**
   * Update live performance data
   */
  async updateLivePerformance(
    strategyId: string,
    performanceData: any,
    client?: PoolClient
  ): Promise<boolean> {
    const result = await this.update(strategyId, {
      live_performance: JSON.stringify(performanceData)
    } as any, client);

    return result !== null;
  }

  /**
   * Clone a strategy for a user
   */
  async cloneStrategy(
    originalStrategyId: string,
    newUserId: string,
    newName?: string,
    client?: PoolClient
  ): Promise<TradingStrategy | null> {
    const originalStrategy = await this.findById(originalStrategyId, client);
    if (!originalStrategy) return null;

    const clonedData = {
      ...originalStrategy,
      strategy_id: undefined, // Will be auto-generated
      name: newName || `${originalStrategy.name} (Copy)`,
      created_by: newUserId,
      is_public: false,
      status: 'draft' as const,
      backtest_results: '[]',
      live_performance: null
    };

    delete clonedData.strategy_id;
    delete clonedData.created_at;
    delete clonedData.updated_at;

    const result = await this.create(clonedData, client);
    return transformTradingStrategy(result);
  }

  /**
   * Search strategies by name or description
   */
  async searchStrategies(
    searchTerm: string,
    userId?: string,
    includePublic: boolean = true,
    page: number = 1,
    limit: number = 20,
    client?: PoolClient
  ): Promise<PaginatedResponse<TradingStrategy>> {
    const { offset } = { offset: (page - 1) * limit };
    
    let whereClause = `WHERE (name ILIKE $1 OR description ILIKE $1)`;
    let params: any[] = [`%${searchTerm}%`];

    if (userId && includePublic) {
      whereClause += ` AND (created_by = $2 OR is_public = true)`;
      params.push(userId);
    } else if (userId) {
      whereClause += ` AND created_by = $2`;
      params.push(userId);
    } else if (includePublic) {
      whereClause += ` AND is_public = true`;
    }

    const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
    const dataQuery = `
      SELECT * FROM ${this.tableName} 
      ${whereClause} 
      ORDER BY created_at DESC 
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);

    try {
      const [countResult, dataResult] = await Promise.all([
        this.executeQuery<{ total: string }>(countQuery, params.slice(0, -2), client),
        this.executeQuery<DbTradingStrategy>(dataQuery, params, client)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      return {
        data: dataResult.rows.map(transformTradingStrategy),
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    } catch (error) {
      console.error('Error searching strategies:', error);
      throw error;
    }
  }

  /**
   * Get strategy statistics
   */
  async getStrategyStats(userId?: string, client?: PoolClient) {
    let whereClause = '';
    let params: any[] = [];

    if (userId) {
      whereClause = 'WHERE created_by = $1';
      params.push(userId);
    }

    const query = `
      SELECT 
        status,
        COUNT(*) as count,
        AVG(CASE WHEN backtest_results != '[]' THEN 1 ELSE 0 END) as avg_backtested
      FROM ${this.tableName} 
      ${whereClause}
      GROUP BY status
      ORDER BY status
    `;

    try {
      const result = await this.executeQuery(query, params, client);
      return result.rows;
    } catch (error) {
      console.error('Error getting strategy stats:', error);
      throw error;
    }
  }
}