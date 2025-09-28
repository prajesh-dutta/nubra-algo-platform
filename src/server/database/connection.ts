import { Pool, PoolClient, QueryResult } from 'pg';
import { createSafeLogObject } from '../../shared/utils/dataTransforms';

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'nubra_trading',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
};

// Create connection pool
const pool = new Pool(dbConfig);

// Handle pool errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Database connection class
export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private pool: Pool;

  private constructor() {
    this.pool = pool;
  }

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  /**
   * Execute a query with parameters
   */
  async query<T = any>(text: string, params?: any[]): Promise<QueryResult<T>> {
    const start = Date.now();
    
    try {
      const result = await this.pool.query<T>(text, params);
      const duration = Date.now() - start;
      
      // Log query performance (only in development)
      if (process.env.NODE_ENV === 'development') {
        console.log('Executed query', {
          text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
          duration: `${duration}ms`,
          rows: result.rowCount
        });
      }
      
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      console.error('Database query error', {
        text: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
        params: createSafeLogObject(params),
        duration: `${duration}ms`,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  /**
   * Get a client from the pool for transactions
   */
  async getClient(): Promise<PoolClient> {
    return await this.pool.connect();
  }

  /**
   * Execute multiple queries in a transaction
   */
  async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.getClient();
    
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Check database connection health
   */
  async healthCheck(): Promise<boolean> {
    try {
      const result = await this.query('SELECT 1 as health');
      return result.rows[0]?.health === 1;
    } catch (error) {
      console.error('Database health check failed:', error);
      return false;
    }
  }

  /**
   * Close all connections in the pool
   */
  async close(): Promise<void> {
    await this.pool.end();
  }

  /**
   * Get pool statistics
   */
  getPoolStats() {
    return {
      totalCount: this.pool.totalCount,
      idleCount: this.pool.idleCount,
      waitingCount: this.pool.waitingCount
    };
  }
}

// Export singleton instance
export const db = DatabaseConnection.getInstance();

// Helper function for building WHERE clauses
export const buildWhereClause = (conditions: Record<string, any>): { clause: string; values: any[] } => {
  const keys = Object.keys(conditions).filter(key => conditions[key] !== undefined);
  
  if (keys.length === 0) {
    return { clause: '', values: [] };
  }

  const clause = 'WHERE ' + keys.map((key, index) => `${key} = $${index + 1}`).join(' AND ');
  const values = keys.map(key => conditions[key]);

  return { clause, values };
};

// Helper function for building UPDATE SET clause
export const buildSetClause = (updates: Record<string, any>): { clause: string; values: any[] } => {
  const keys = Object.keys(updates).filter(key => updates[key] !== undefined);
  
  if (keys.length === 0) {
    return { clause: '', values: [] };
  }

  const clause = 'SET ' + keys.map((key, index) => `${key} = $${index + 1}`).join(', ');
  const values = keys.map(key => updates[key]);

  return { clause, values };
};

// Helper function for pagination
export const buildPaginationClause = (page: number = 1, limit: number = 20): { clause: string; offset: number } => {
  const offset = (page - 1) * limit;
  const clause = `LIMIT ${limit} OFFSET ${offset}`;
  
  return { clause, offset };
};

// Helper function for ordering
export const buildOrderClause = (orderBy?: string, direction: 'ASC' | 'DESC' = 'DESC'): string => {
  if (!orderBy) return '';
  
  // Sanitize orderBy to prevent SQL injection
  const sanitizedOrderBy = orderBy.replace(/[^a-zA-Z0-9_]/g, '');
  return `ORDER BY ${sanitizedOrderBy} ${direction}`;
};