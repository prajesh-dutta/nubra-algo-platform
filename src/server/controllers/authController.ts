import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { validateLogin, validateRegister } from '../../shared/utils/validation';
import { createErrorResponse, createSuccessResponse } from '../../shared/utils/helpers';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      // Validate request data
      const { error, value } = validateRegister(req.body);
      if (error) {
        res.status(400).json(createErrorResponse(error.details[0].message));
        return;
      }

      // Register user
      const authResponse = await authService.register(value);

      res.status(201).json(createSuccessResponse(authResponse, 'User registered successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      res.status(400).json(createErrorResponse(message));
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      // Validate request data
      const { error, value } = validateLogin(req.body);
      if (error) {
        res.status(400).json(createErrorResponse(error.details[0].message));
        return;
      }

      // Login user
      const authResponse = await authService.login(value);

      res.json(createSuccessResponse(authResponse, 'Login successful'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      res.status(401).json(createErrorResponse(message));
    }
  }

  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json(createErrorResponse('Refresh token required'));
        return;
      }

      const tokens = await authService.refreshToken(refreshToken);

      res.json(createSuccessResponse(tokens, 'Token refreshed successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Token refresh failed';
      res.status(401).json(createErrorResponse(message));
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        await authService.logout(refreshToken);
      }

      res.json(createSuccessResponse(null, 'Logout successful'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed';
      res.status(400).json(createErrorResponse(message));
    }
  }

  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      const user = await authService.getUserById(req.user.userId);
      if (!user) {
        res.status(404).json(createErrorResponse('User not found'));
        return;
      }

      res.json(createSuccessResponse(user));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get profile';
      res.status(500).json(createErrorResponse(message));
    }
  }

  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      const { firstName, lastName, email } = req.body;
      const updates: any = {};

      if (firstName) updates.firstName = firstName;
      if (lastName) updates.lastName = lastName;
      if (email) updates.email = email;

      const updatedUser = await authService.updateUserProfile(req.user.userId, updates);

      res.json(createSuccessResponse(updatedUser, 'Profile updated successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Profile update failed';
      res.status(400).json(createErrorResponse(message));
    }
  }

  async changePassword(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json(createErrorResponse('User not authenticated'));
        return;
      }

      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        res.status(400).json(createErrorResponse('Current password and new password are required'));
        return;
      }

      await authService.changePassword(req.user.userId, currentPassword, newPassword);

      res.json(createSuccessResponse(null, 'Password changed successfully'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Password change failed';
      res.status(400).json(createErrorResponse(message));
    }
  }

  // Development endpoints
  async createTestUser(req: Request, res: Response): Promise<void> {
    try {
      const user = await authService.createTestUser();
      res.json(createSuccessResponse(user, 'Test user created'));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create test user';
      res.status(400).json(createErrorResponse(message));
    }
  }

  async getAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = authService.getAllUsers();
      res.json(createSuccessResponse(users));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to get users';
      res.status(500).json(createErrorResponse(message));
    }
  }
}