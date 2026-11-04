import {
  AuthResponseData,
  AuthUserDTO,
  LoginDTO,
  RegisterDTO,
  ResetPasswordDTO,
  UserRole,
} from '@campusconnect/shared';
import { ApiError, requestApi, setAccessToken } from './api';

function assertData<T>(data: T | null): T {
  if (data === null || data === undefined) {
    throw new ApiError(500, 'NO_DATA', 'No response payload received from server');
  }
  return data;
}

export const authService = {
  async register(dto: RegisterDTO): Promise<AuthResponseData> {
    const res = await requestApi<AuthResponseData>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    const data = assertData(res.data);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    return data;
  },

  async login(dto: LoginDTO): Promise<AuthResponseData> {
    const res = await requestApi<AuthResponseData>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    const data = assertData(res.data);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    return data;
  },

  async logout(): Promise<void> {
    try {
      await requestApi<{ loggedOut: boolean }>('/auth/logout', {
        method: 'POST',
      });
    } finally {
      setAccessToken(null);
    }
  },

  async refreshToken(): Promise<AuthResponseData> {
    const res = await requestApi<AuthResponseData>('/auth/refresh', {
      method: 'POST',
    });
    const data = assertData(res.data);
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    return data;
  },

  async getCurrentUser(): Promise<AuthUserDTO> {
    const res = await requestApi<{ user: AuthUserDTO }>('/auth/me', {
      method: 'GET',
    });
    const data = assertData(res.data);
    return data.user;
  },

  async verifyEmail(token: string): Promise<{ message: string; isEmailVerified: boolean }> {
    const res = await requestApi<{ message: string; isEmailVerified: boolean }>(
      '/auth/verify-email',
      {
        method: 'POST',
        body: JSON.stringify({ token }),
      },
    );
    return assertData(res.data);
  },

  async resendVerification(email: string): Promise<{ message: string }> {
    const res = await requestApi<{ message: string }>('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return assertData(res.data);
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await requestApi<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return assertData(res.data);
  },

  async resetPassword(dto: ResetPasswordDTO): Promise<{ message: string }> {
    const res = await requestApi<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
    setAccessToken(null);
    return assertData(res.data);
  },

  async selectRole(role: UserRole): Promise<AuthUserDTO> {
    const res = await requestApi<{ user: AuthUserDTO }>('/auth/select-role', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    const data = assertData(res.data);
    return data.user;
  },
};
