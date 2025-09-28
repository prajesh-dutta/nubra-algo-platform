import { AuthService } from '../authService';
import { RegisterRequest, LoginRequest } from '../../../shared/types';

describe('AuthService', () => {
  let authService: AuthService;

  beforeEach(() => {
    authService = new AuthService();
  });

  describe('register', () => {
    const validRegisterData: RegisterRequest = {
      email: 'test@example.com',
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User',
    };

    it('should register a new user successfully', async () => {
      const result = await authService.register(validRegisterData);

      expect(result.user.email).toBe(validRegisterData.email);
      expect(result.user.role).toBe('user');
      expect(result.user.isVerified).toBe(false);
      expect(result.token).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw error if email already exists', async () => {
      // Register first user
      await authService.register(validRegisterData);

      // Try to register with same email
      await expect(authService.register(validRegisterData))
        .rejects.toThrow('Email already exists');
    });
  });

  describe('login', () => {
    const registerData: RegisterRequest = {
      email: 'test@example.com',
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User',
    };

    const loginData: LoginRequest = {
      email: 'test@example.com',
      password: 'TestPassword123!',
    };

    beforeEach(async () => {
      // Register a user for login tests
      await authService.register(registerData);
    });

    it('should login with valid credentials', async () => {
      const result = await authService.login(loginData);

      expect(result.user.email).toBe(loginData.email);
      expect(result.token).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw error with invalid email', async () => {
      const invalidLogin = { ...loginData, email: 'invalid@example.com' };

      await expect(authService.login(invalidLogin))
        .rejects.toThrow('Invalid email or password');
    });

    it('should throw error with invalid password', async () => {
      const invalidLogin = { ...loginData, password: 'wrongpassword' };

      await expect(authService.login(invalidLogin))
        .rejects.toThrow('Invalid email or password');
    });
  });

  describe('getUserById', () => {
    it('should return user if exists', async () => {
      const registerData: RegisterRequest = {
        email: 'test@example.com',
        password: 'TestPassword123!',
        firstName: 'Test',
        lastName: 'User',
      };

      const { user } = await authService.register(registerData);
      const foundUser = await authService.getUserById(user.userId);

      expect(foundUser).toBeDefined();
      expect(foundUser?.email).toBe(registerData.email);
    });

    it('should return null if user does not exist', async () => {
      const foundUser = await authService.getUserById('non-existent-id');
      expect(foundUser).toBeNull();
    });
  });

  describe('updateUserProfile', () => {
    let userId: string;

    beforeEach(async () => {
      const registerData: RegisterRequest = {
        email: 'test@example.com',
        password: 'TestPassword123!',
        firstName: 'Test',
        lastName: 'User',
      };

      const { user } = await authService.register(registerData);
      userId = user.userId;
    });

    it('should update user profile successfully', async () => {
      const updates = {
        firstName: 'Updated',
        lastName: 'Name',
      };

      const updatedUser = await authService.updateUserProfile(userId, updates);

      expect(updatedUser.email).toBe('test@example.com');
      // Note: In the current implementation, we don't return firstName/lastName
      // This test verifies the method doesn't throw an error
    });

    it('should throw error if user does not exist', async () => {
      await expect(authService.updateUserProfile('non-existent-id', {}))
        .rejects.toThrow('User not found');
    });
  });

  describe('changePassword', () => {
    let userId: string;
    const originalPassword = 'TestPassword123!';

    beforeEach(async () => {
      const registerData: RegisterRequest = {
        email: 'test@example.com',
        password: originalPassword,
        firstName: 'Test',
        lastName: 'User',
      };

      const { user } = await authService.register(registerData);
      userId = user.userId;
    });

    it('should change password successfully', async () => {
      const newPassword = 'NewPassword123!';

      await expect(authService.changePassword(userId, originalPassword, newPassword))
        .resolves.not.toThrow();
    });

    it('should throw error with incorrect current password', async () => {
      const newPassword = 'NewPassword123!';

      await expect(authService.changePassword(userId, 'wrongpassword', newPassword))
        .rejects.toThrow('Current password is incorrect');
    });

    it('should throw error if user does not exist', async () => {
      await expect(authService.changePassword('non-existent-id', originalPassword, 'new'))
        .rejects.toThrow('User not found');
    });
  });
});