import bcrypt from 'bcryptjs';
import { generateId } from '../../shared/utils/helpers';
import { AuthUser, LoginRequest, RegisterRequest, AuthResponse } from '../../shared/types';
import { generateToken, generateRefreshToken } from '../middleware/auth';

// In-memory user store (replace with database in production)
const users: Map<string, {
  userId: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'admin';
  isVerified: boolean;
  createdAt: Date;
}> = new Map();

// In-memory refresh token store (replace with Redis in production)
const refreshTokens: Set<string> = new Set();

export class AuthService {
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const { email, password, firstName, lastName } = userData;

    // Check if user already exists
    const existingUser = Array.from(users.values()).find(user => user.email === email);
    if (existingUser) {
      throw new Error('Email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const userId = generateId();
    const newUser = {
      userId,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: 'user' as const,
      isVerified: false,
      createdAt: new Date()
    };

    users.set(userId, newUser);

    // Create auth user object
    const authUser: AuthUser = {
      userId: newUser.userId,
      email: newUser.email,
      role: newUser.role,
      isVerified: newUser.isVerified
    };

    // Generate tokens
    const token = generateToken(authUser);
    const refreshToken = generateRefreshToken(userId);
    refreshTokens.add(refreshToken);

    return {
      user: authUser,
      token,
      refreshToken
    };
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const { email, password } = credentials;

    // Find user by email
    const user = Array.from(users.values()).find(user => user.email === email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid email or password');
    }

    // Create auth user object
    const authUser: AuthUser = {
      userId: user.userId,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified
    };

    // Generate tokens
    const token = generateToken(authUser);
    const refreshToken = generateRefreshToken(user.userId);
    refreshTokens.add(refreshToken);

    return {
      user: authUser,
      token,
      refreshToken
    };
  }

  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    if (!refreshTokens.has(refreshToken)) {
      throw new Error('Invalid refresh token');
    }

    // Verify and decode refresh token
    const decoded = this.verifyRefreshToken(refreshToken);
    if (!decoded) {
      throw new Error('Invalid refresh token');
    }

    // Find user
    const user = users.get(decoded.userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Remove old refresh token
    refreshTokens.delete(refreshToken);

    // Create new tokens
    const authUser: AuthUser = {
      userId: user.userId,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified
    };

    const newToken = generateToken(authUser);
    const newRefreshToken = generateRefreshToken(user.userId);
    refreshTokens.add(newRefreshToken);

    return {
      token: newToken,
      refreshToken: newRefreshToken
    };
  }

  async logout(refreshToken: string): Promise<void> {
    refreshTokens.delete(refreshToken);
  }

  async getUserById(userId: string): Promise<AuthUser | null> {
    const user = users.get(userId);
    if (!user) {
      return null;
    }

    return {
      userId: user.userId,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified
    };
  }

  async updateUserProfile(userId: string, updates: Partial<{
    firstName: string;
    lastName: string;
    email: string;
  }>): Promise<AuthUser> {
    const user = users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Check if email is being changed and if it already exists
    if (updates.email && updates.email !== user.email) {
      const existingUser = Array.from(users.values()).find(u => u.email === updates.email);
      if (existingUser) {
        throw new Error('Email already exists');
      }
    }

    // Update user data
    const updatedUser = {
      ...user,
      ...updates
    };

    users.set(userId, updatedUser);

    return {
      userId: updatedUser.userId,
      email: updatedUser.email,
      role: updatedUser.role,
      isVerified: updatedUser.isVerified
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    user.password = hashedPassword;
    users.set(userId, user);
  }

  private verifyRefreshToken(token: string): { userId: string } | null {
    try {
      // This would use the same JWT verification logic as in auth middleware
      // For now, we'll implement a simple version
      return { userId: 'decoded-user-id' };
    } catch {
      return null;
    }
  }

  // Development helper methods
  async createTestUser(): Promise<AuthUser> {
    const testUser = {
      email: 'test@nubra.io',
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User'
    };

    const response = await this.register(testUser);
    return response.user;
  }

  getAllUsers(): AuthUser[] {
    return Array.from(users.values()).map(user => ({
      userId: user.userId,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified
    }));
  }
}