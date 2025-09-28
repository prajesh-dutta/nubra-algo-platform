import { AuthResponse, LoginRequest, RegisterRequest, AuthUser, ApiResponse } from '../../shared/types';
import { API_ENDPOINTS } from '../../shared/utils/constants';

class ClientAuthService {
  private baseURL = '/api';

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    const response = await fetch(`${this.baseURL}${API_ENDPOINTS.AUTH.REGISTER}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    const result: ApiResponse<AuthResponse> = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Registration failed');
    }

    // Store tokens
    this.setTokens(result.data.token, result.data.refreshToken);

    return result.data;
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${this.baseURL}${API_ENDPOINTS.AUTH.LOGIN}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const result: ApiResponse<AuthResponse> = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Login failed');
    }

    // Store tokens
    this.setTokens(result.data.token, result.data.refreshToken);

    return result.data;
  }

  async logout(): Promise<void> {
    const refreshToken = this.getRefreshToken();

    try {
      await fetch(`${this.baseURL}${API_ENDPOINTS.AUTH.LOGOUT}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });
    } catch (error) {
      console.error('Logout request failed:', error);
    }

    // Clear tokens regardless of API call success
    this.clearTokens();
  }

  async refreshToken(): Promise<{ token: string; refreshToken: string }> {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${this.baseURL}${API_ENDPOINTS.AUTH.REFRESH}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    const result: ApiResponse<{ token: string; refreshToken: string }> = await response.json();

    if (!result.success || !result.data) {
      this.clearTokens();
      throw new Error(result.error || 'Token refresh failed');
    }

    // Update stored tokens
    this.setTokens(result.data.token, result.data.refreshToken);

    return result.data;
  }

  async getProfile(): Promise<AuthUser> {
    const response = await this.authenticatedFetch(`${this.baseURL}${API_ENDPOINTS.AUTH.PROFILE}`);
    const result: ApiResponse<AuthUser> = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to get profile');
    }

    return result.data;
  }

  async updateProfile(updates: Partial<{
    firstName: string;
    lastName: string;
    email: string;
  }>): Promise<AuthUser> {
    const response = await this.authenticatedFetch(`${this.baseURL}${API_ENDPOINTS.AUTH.PROFILE}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    const result: ApiResponse<AuthUser> = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Profile update failed');
    }

    return result.data;
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const response = await this.authenticatedFetch(`${this.baseURL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    const result: ApiResponse<null> = await response.json();

    if (!result.success) {
      throw new Error(result.error || 'Password change failed');
    }
  }

  // Token management
  private setTokens(token: string, refreshToken: string): void {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('refresh_token', refreshToken);
  }

  private getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  private clearTokens(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
  }

  // Authenticated fetch wrapper
  private async authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
    let token = this.getToken();

    if (!token) {
      throw new Error('No authentication token available');
    }

    // Add authorization header
    const headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
    };

    let response = await fetch(url, { ...options, headers });

    // If token expired, try to refresh
    if (response.status === 401) {
      try {
        const newTokens = await this.refreshToken();
        token = newTokens.token;

        // Retry with new token
        const newHeaders = {
          ...options.headers,
          'Authorization': `Bearer ${token}`,
        };

        response = await fetch(url, { ...options, headers: newHeaders });
      } catch (refreshError) {
        // Refresh failed, redirect to login
        this.clearTokens();
        window.location.href = '/login';
        throw new Error('Authentication failed');
      }
    }

    return response;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Get current user from token (basic implementation)
  getCurrentUser(): AuthUser | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      // Decode JWT token (basic implementation - in production use a proper JWT library)
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
        isVerified: payload.isVerified,
      };
    } catch {
      return null;
    }
  }
}

export const authService = new ClientAuthService();