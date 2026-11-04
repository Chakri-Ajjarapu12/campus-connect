import {
  RegisterDTO,
  LoginDTO,
  AuthUserDTO,
  AuthResponseData,
  UserRole,
} from '@campusconnect/shared';
import { RequestContext } from '../../types';

export interface AuthSessionResult extends AuthResponseData {
  rawRefreshToken: string;
}

export interface RefreshSessionResult {
  accessToken: string;
  newRefreshToken: string;
  user: AuthUserDTO;
}

export interface IAuthService {
  register(input: RegisterDTO, context?: RequestContext): Promise<AuthSessionResult>;
  login(input: LoginDTO, context?: RequestContext): Promise<AuthSessionResult>;
  refreshToken(rawRefreshToken: string, context?: RequestContext): Promise<RefreshSessionResult>;
  logout(rawRefreshToken: string): Promise<void>;
  verifyEmail(token: string): Promise<{ success: boolean; message: string }>;
  resendVerification(email: string): Promise<{ success: boolean; message: string }>;
  forgotPassword(email: string): Promise<{ success: boolean; message: string }>;
  resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }>;
  selectRole(userId: string, role: UserRole): Promise<AuthUserDTO>;
  getCurrentUser(userId: string): Promise<AuthUserDTO>;
}
