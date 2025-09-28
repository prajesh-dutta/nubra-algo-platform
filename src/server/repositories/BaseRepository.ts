import { PoolClient, QueryResult } from 'pg';
import { db, buildWhereClause, buildSetClause, buildPaginationClause, buildOrderClause } from '../database/connection';
import { PaginatedResponse } from '../../shared/types';

export abstract class BaseRepository<T> {
  protected tableName: string;
  protected primaryKey: string;

  constructor(tableName: string, primaryKey: string = 'id') {
    this.tableName = tableName;
    this.primaryKey = primaryKey;
  }

  /**
   * Find a record by ID
   */
  async findById(id: string, client?: PoolClient): Promise<T | null> {
    const query = `SELECT * FROM ${this.tableName} WHERE ${this.primaryKey} = $1`;
    const executor = client || db;
    
    try {
      const result = await executor.query<T>(query, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error(`Error finding ${this.tableName} by ID:`, error);
      throw error;
    }
  }

  /**
   * Find records by conditions
   */
  async findBy(
    conditions: Record<string, any>,
    options: {
      orderBy?: string;
      direction?: 'ASC' | 'DESC';
      limit?: number;
      offset?: number;
    } = {},
    client?: PoolClient
  ): Promise<T[]> {
    const { clause: whereClause, values } = buildWhereClause(conditions);
    const orderClause = buildOrderClause(options.orderBy, options.direction);
    const limitClause = options.limit ? `LIMIT ${options.limit}` : '';
    const offsetClause = options.offset ? `OFFSET ${options.offset}` : '';

    const query = `
      SELECT * FROM ${this.tableName} 
      ${whereClause} 
      ${orderClause} 
      ${limitClause} 
      ${offsetClause}
    `.trim();

    const executor = client || db;
    
    try {
      const result = await executor.query<T>(query, values);
      return result.rows;
    } catch (error) {
      console.error(`Error finding ${this.tableName} records:`, error);
      throw error;
    }
  }

  /**
   * Find one record by conditions
   */
  async findOneBy(conditions: Record<string, any>, client?: PoolClient): Promise<T | null> {
    const records = await this.findBy(conditions, { limit: 1 }, client);
    return records[0] || null;
  }

  /**
   * Get all records with pagination
   */
  async findAll(
    page: number = 1,
    limit: number = 20,
    orderBy?: string,
    direction: 'ASC' | 'DESC' = 'DESC',
    client?: PoolClient
  ): Promise<PaginatedResponse<T>> {
    const { offset } = buildPaginationClause(page, limit);
    const orderClause = buildOrderClause(orderBy, direction);

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM ${this.tableName}`;
    const dataQuery = `
      SELECT * FROM ${this.tableName} 
      ${orderClause} 
      LIMIT ${limit} OFFSET ${offset}
    `;

    const executor = client || db;

    try {
      const [countResult, dataResult] = await Promise.all([
        executor.query<{ total: string }>(countQuery),
        executor.query<T>(dataQuery)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPages = Math.ceil(total / limit);

      return {
        data: dataResult.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      };
    } catch (error) {
      console.error(`Error getting all ${this.tableName} records:`, error);
      throw error;
    }
  }

  /**
   * Create a new record
   */
  async create(data: Partial<T>, client?: PoolClient): Promise<T> {
    const keys = Object.keys(data).filter(key => data[key as keyof T] !== undefined);
    const values = keys.map(key => data[key as keyof T]);
    const placeholders = keys.map((_, index) => `$${index + 1}`).join(', ');
    const columns = keys.join(', ');

    const query = `
      INSERT INTO ${this.tableName} (${columns}) 
      VALUES (${placeholders}) 
      RETURNING *
    `;

    const executor = client || db;

    try {
      const result = await executor.query<T>(query, values);
      return result.rows[0];
    } catch (error) {
      console.error(`Error creating ${this.tableName} record:`, error);
      throw error;
    }
  }

  /**
   * Update a record by ID
   */
  async update(id: string, updates: Partial<T>, client?: PoolClient): Promise<T | null> {
    const { clause: setClause, values } = buildSetClause(updates as Record<string, any>);
    
    if (!setClause) {
      throw new Error('No valid updates provided');
    }

    const query = `
      UPDATE ${this.tableName} 
      ${setClause} 
      WHERE ${this.primaryKey} = $${values.length + 1} 
      RETURNING *
    `;

    const executor = client || db;

    try {
      const result = await executor.query<T>(query, [...values, id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error(`Error updating ${this.tableName} record:`, error);
      throw error;
    }
  }

  /**
   * Delete a record by ID
   */
  async delete(id: string, client?: PoolClient): Promise<boolean> {
    const query = `DELETE FROM ${this.tableName} WHERE ${this.primaryKey} = $1`;
    const executor = client || db;

    try {
      const result = await executor.query(query, [id]);
      return (result.rowCount || 0) > 0;
    } catch (error) {
      console.error(`Error deleting ${this.tableName} record:`, error);
      throw error;
    }
  }

  /**
   * Check if a record exists
   */
  async exists(id: string, client?: PoolClient): Promise<boolean> {
    const query = `SELECT 1 FROM ${this.tableName} WHERE ${this.primaryKey} = $1 LIMIT 1`;
    const executor = client || db;

    try {
      const result = await executor.query(query, [id]);
      return result.rows.length > 0;
    } catch (error) {
      console.error(`Error checking ${this.tableName} existence:`, error);
      throw error;
    }
  }

  /**
   * Count records by conditions
   */
  async count(conditions: Record<string, any> = {}, client?: PoolClient): Promise<number> {
    const { clause: whereClause, values } = buildWhereClause(conditions);
    const query = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
    const executor = client || db;

    try {
      const result = await executor.query<{ total: string }>(query, values);
      return parseInt(result.rows[0].total);
    } catch (error) {
      console.error(`Error counting ${this.tableName} records:`, error);
      throw error;
    }
  }

  /**
   * Execute a custom query
   */
  protected async executeQuery<R = any>(
    query: string, 
    params: any[] = [], 
    client?: PoolClient
  ): Promise<QueryResult<R>> {
    const executor = client || db;
    return await executor.query<R>(query, params);
  }

  /**
   * Execute multiple operations in a transaction
   */
  async transaction<R>(callback: (client: PoolClient) => Promise<R>): Promise<R> {
    return await db.transaction(callback);
  }
}