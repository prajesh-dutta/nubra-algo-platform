import { PoolClient } from 'pg';
import { BaseRepository } from './BaseRepository';
import { UserProfile } from '../../shared/types';
import { transformUserProfile, transformUserProfileToDb } from '../../shared/utils/dataTransforms';

interface DbUser {
  user_id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role: 'user' | 'admin';
  is_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

interface DbUserProfile {
  user_id: string;
  trading_experience: 'beginner' | 'intermediate' | 'advanced';
  risk_tolerance: 'conservative' | 'moderate' | 'aggressive';
  trading_goals: string; // JSON string
  preferred_instruments: string; // JSON string
  available_capital: number;
  trading_timeframe: 'scalping' | 'day' | 'swing' | 'position';
  onboarding_current_step: number;
  onboarding_completed_modules: string; // JSON string
  onboarding_practice_hours: number;
  created_at: Date;
  updated_at: Date;
}

export class UserRepository extends BaseRepository<DbUser> {
  constructor() {
    super('users', 'user_id');
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string, client?: PoolClient): Promise<DbUser | null> {
    return await this.findOneBy({ email }, client);
  }

  /**
   * Create a new user with basic profile
   */
  async createUser(userData: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    role?: 'user' | 'admin';
  }, client?: PoolClient): Promise<DbUser> {
    const userRecord = {
      email: userData.email,
      password_hash: userData.passwordHash,
      first_name: userData.firstName,
      last_name: userData.lastName,
      role: userData.role || 'user',
      is_verified: false
    };

    return await this.create(userRecord, client);
  }

  /**
   * Update user password
   */
  async updatePassword(userId: string, passwordHash: string, client?: PoolClient): Promise<boolean> {
    const result = await this.update(userId, { password_hash: passwordHash } as any, client);
    return result !== null;
  }

  /**
   * Verify user email
   */
  async verifyEmail(userId: string, client?: PoolClient): Promise<boolean> {
    const result = await this.update(userId, { is_verified: true } as any, client);
    return result !== null;
  }

  /**
   * Get user with profile information
   */
  async getUserWithProfile(userId: string, client?: PoolClient): Promise<UserProfile | null> {
    const query = `
      SELECT 
        u.user_id,
        u.email,
        u.first_name,
        u.last_name,
        u.role,
        u.is_verified,
        u.created_at,
        u.updated_at,
        p.trading_experience,
        p.risk_tolerance,
        p.trading_goals,
        p.preferred_instruments,
        p.available_capital,
        p.trading_timeframe,
        p.onboarding_current_step,
        p.onboarding_completed_modules,
        p.onboarding_practice_hours
      FROM users u
      LEFT JOIN user_profiles p ON u.user_id = p.user_id
      WHERE u.user_id = $1
    `;

    const executor = client || this;

    try {
      const result = await this.executeQuery(query, [userId], client);
      
      if (result.rows.length === 0) {
        return null;
      }

      const row = result.rows[0];
      return transformUserProfile(row);
    } catch (error) {
      console.error('Error getting user with profile:', error);
      throw error;
    }
  }

  /**
   * Update user basic information
   */
  async updateUserInfo(userId: string, updates: {
    firstName?: string;
    lastName?: string;
    email?: string;
  }, client?: PoolClient): Promise<DbUser | null> {
    const dbUpdates: any = {};
    
    if (updates.firstName) dbUpdates.first_name = updates.firstName;
    if (updates.lastName) dbUpdates.last_name = updates.lastName;
    if (updates.email) dbUpdates.email = updates.email;

    return await this.update(userId, dbUpdates, client);
  }
}

export class UserProfileRepository extends BaseRepository<DbUserProfile> {
  constructor() {
    super('user_profiles', 'user_id');
  }

  /**
   * Create or update user profile
   */
  async upsertProfile(userId: string, profileData: Partial<UserProfile>, client?: PoolClient): Promise<UserProfile> {
    const dbData = transformUserProfileToDb({ ...profileData, userId });

    // Try to update first
    const existingProfile = await this.findById(userId, client);
    
    let result: DbUserProfile;
    
    if (existingProfile) {
      result = await this.update(userId, dbData, client) as DbUserProfile;
    } else {
      result = await this.create({ user_id: userId, ...dbData }, client);
    }

    // Return the full profile with user information
    const userRepo = new UserRepository();
    const fullProfile = await userRepo.getUserWithProfile(userId, client);
    
    if (!fullProfile) {
      throw new Error('Failed to retrieve updated profile');
    }

    return fullProfile;
  }

  /**
   * Update onboarding progress
   */
  async updateOnboardingProgress(userId: string, progress: {
    currentStep?: number;
    completedModules?: string[];
    practiceHours?: number;
  }, client?: PoolClient): Promise<boolean> {
    const updates: any = {};

    if (progress.currentStep !== undefined) {
      updates.onboarding_current_step = progress.currentStep;
    }
    if (progress.completedModules) {
      updates.onboarding_completed_modules = JSON.stringify(progress.completedModules);
    }
    if (progress.practiceHours !== undefined) {
      updates.onboarding_practice_hours = progress.practiceHours;
    }

    const result = await this.update(userId, updates, client);
    return result !== null;
  }

  /**
   * Get users by trading experience level
   */
  async getUsersByExperience(
    experience: 'beginner' | 'intermediate' | 'advanced',
    page: number = 1,
    limit: number = 20,
    client?: PoolClient
  ) {
    return await this.findBy(
      { trading_experience: experience },
      { orderBy: 'created_at', direction: 'DESC', limit, offset: (page - 1) * limit },
      client
    );
  }

  /**
   * Get users by risk tolerance
   */
  async getUsersByRiskTolerance(
    riskTolerance: 'conservative' | 'moderate' | 'aggressive',
    page: number = 1,
    limit: number = 20,
    client?: PoolClient
  ) {
    return await this.findBy(
      { risk_tolerance: riskTolerance },
      { orderBy: 'created_at', direction: 'DESC', limit, offset: (page - 1) * limit },
      client
    );
  }

  /**
   * Get onboarding statistics
   */
  async getOnboardingStats(client?: PoolClient) {
    const query = `
      SELECT 
        onboarding_current_step,
        COUNT(*) as user_count,
        AVG(onboarding_practice_hours) as avg_practice_hours
      FROM user_profiles 
      GROUP BY onboarding_current_step
      ORDER BY onboarding_current_step
    `;

    try {
      const result = await this.executeQuery(query, [], client);
      return result.rows;
    } catch (error) {
      console.error('Error getting onboarding stats:', error);
      throw error;
    }
  }

  /**
   * Get users ready for algorithmic trading (completed onboarding)
   */
  async getUsersReadyForAlgoTrading(client?: PoolClient) {
    const query = `
      SELECT u.user_id, u.email, p.trading_experience, p.available_capital
      FROM users u
      JOIN user_profiles p ON u.user_id = p.user_id
      WHERE p.onboarding_current_step >= 8
      AND p.available_capital > 0
      ORDER BY p.created_at DESC
    `;

    try {
      const result = await this.executeQuery(query, [], client);
      return result.rows;
    } catch (error) {
      console.error('Error getting users ready for algo trading:', error);
      throw error;
    }
  }
}